import { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { signInWithPopup } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileArchive,
  FolderOpen,
  Image as ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { auth, db, googleProvider } from '../firebase';
import {
  clearDriveAccessToken,
  DriveFolder,
  DriveMediaFile,
  extractDriveFolderIdFromInput,
  formatTitleFromFilename,
  getCachedDriveAccessToken,
  inferCategoryFromFilename,
  listFolderContents,
  SavedGalleryCategory,
  SavedGalleryItem,
  searchDriveFolders,
  signInForGoogleDrive,
} from '../services/googleDriveAuth';

interface DriveGalleryImportModalProps {
  open: boolean;
  onClose: () => void;
  existingCount: number;
  onImported: (items: SavedGalleryItem[]) => void;
}

const DEFAULT_FOLDER_QUERY = 'Gallery PDF Images';
const CATEGORIES: SavedGalleryCategory[] = [
  'Events',
  'Workshops',
  'FDPs',
  'Corporate',
  'Students',
];

async function persistGalleryToFirestore(
  items: SavedGalleryItem[],
  replaceStaleLocal = false
): Promise<void> {
  const existingSnap = await getDocs(collection(db, 'galleryItems'));
  const existingIds = new Set(existingSnap.docs.map((d) => d.id));
  const nextIds = new Set(items.map((item) => item.id));

  if (replaceStaleLocal) {
    const staleDocs = existingSnap.docs.filter(
      (d) => !nextIds.has(d.id) && String(d.data().imageUrl ?? '').startsWith('/assets/gallery/')
    );
    for (let i = 0; i < staleDocs.length; i += 50) {
      const batch = writeBatch(db);
      for (const stale of staleDocs.slice(i, i + 50)) {
        batch.delete(stale.ref);
      }
      await batch.commit();
    }
  }

  const FS_CHUNK = 50;
  for (let i = 0; i < items.length; i += FS_CHUNK) {
    const slice = items.slice(i, i + FS_CHUNK);
    const batch = writeBatch(db);
    for (const item of slice) {
      const ref = doc(db, 'galleryItems', item.id);
      if (existingIds.has(item.id)) {
        batch.update(ref, {
          title: item.title,
          caption: item.caption,
          category: item.category,
          imageUrl: item.imageUrl,
          webViewLink: item.webViewLink,
          sortOrder: item.sortOrder,
        });
      } else {
        batch.set(ref, {
          title: item.title,
          caption: item.caption,
          category: item.category,
          imageUrl: item.imageUrl,
          driveFileId: item.driveFileId,
          webViewLink: item.webViewLink,
          sortOrder: item.sortOrder,
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  }
}

export function DriveGalleryImportModal({
  open,
  onClose,
  existingCount,
  onImported,
}: DriveGalleryImportModalProps) {
  const [activeTab, setActiveTab] = useState<'public' | 'drive' | 'upload'>('public');
  const [publicFolderUrl, setPublicFolderUrl] = useState(
    () => siteConfig.gallery.publicDriveFolderUrl || ''
  );
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getCachedDriveAccessToken()
  );
  const [signedInEmail, setSignedInEmail] = useState<string | null>(
    () => auth.currentUser?.email || null
  );
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [folderQuery, setFolderQuery] = useState(DEFAULT_FOLDER_QUERY);
  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [loadingFolders, setLoadingFolders] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<DriveFolder | null>(null);
  const [subfolders, setSubfolders] = useState<DriveFolder[]>([]);

  const [files, setFiles] = useState<DriveMediaFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState<SavedGalleryCategory>('Events');

  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, failed: 0 });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !importing && !clearing) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, importing, clearing, onClose]);

  const getAuthHeaders = useCallback(async (token: string | null): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (auth.currentUser) {
      try {
        const idToken = await auth.currentUser.getIdToken();
        if (idToken) {
          headers['X-Firebase-Id-Token'] = idToken;
        }
      } catch {
        // Continue with Drive access token
      }
    }
    return headers;
  }, []);

  const loadFolderContents = useCallback(
    async (token: string, folder: DriveFolder) => {
      setSelectedFolder(folder);
      setLoadingFiles(true);
      setErrorMsg(null);
      setStatusMessage(null);
      try {
        const result = await listFolderContents(token, folder.id);
        setFiles(result.files);
        setSubfolders(result.subfolders);
      } catch (err) {
        if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
          setAccessToken(null);
          setAuthError('Your Google Drive session expired. Please sign in again.');
        } else {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to read folder files.');
        }
      } finally {
        setLoadingFiles(false);
      }
    },
    []
  );

  const runFolderSearch = useCallback(
    async (token: string, query: string, autoSelectFirstMatch: boolean) => {
      setLoadingFolders(true);
      setErrorMsg(null);
      try {
        let matched = await searchDriveFolders(token, query);
        if (matched.length === 0 && query.trim() !== '') {
          matched = await searchDriveFolders(token, '');
        }
        setFolders(matched);

        if (autoSelectFirstMatch && matched.length > 0) {
          const exact =
            matched.find(
              (f) => f.name.trim().toLowerCase() === DEFAULT_FOLDER_QUERY.toLowerCase()
            ) ||
            matched.find((f) => f.name.toLowerCase().includes('gallery pdf')) ||
            matched.find((f) => f.name.toLowerCase().includes('gallery')) ||
            matched[0];
          await loadFolderContents(token, exact);
        }
      } catch (err) {
        if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
          setAccessToken(null);
          setAuthError('Your Google Drive session expired. Please sign in again.');
        } else {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to search Google Drive.');
        }
      } finally {
        setLoadingFolders(false);
      }
    },
    [loadFolderContents]
  );

  useEffect(() => {
    if (open && accessToken && folders.length === 0 && !loadingFolders) {
      void runFolderSearch(accessToken, DEFAULT_FOLDER_QUERY, true);
    }
  }, [open, accessToken, folders.length, loadingFolders, runFolderSearch]);

  if (!open) return null;

  const isAuthenticated = Boolean(accessToken || auth.currentUser);

  const handleGoogleDriveSignIn = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    setErrorMsg(null);
    try {
      const { user, accessToken: token } = await signInForGoogleDrive();
      setAccessToken(token);
      setSignedInEmail(user.email || null);
      await runFolderSearch(token, DEFAULT_FOLDER_QUERY, true);
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/popup-blocked':
            setAuthError(
              'Your browser blocked the Google sign-in popup. Allow popups or open this app in a new tab and try again.'
            );
            break;
          case 'auth/popup-closed-by-user':
          case 'auth/cancelled-popup-request':
            setAuthError('Sign-in was closed before finishing. Click below to try again.');
            break;
          case 'auth/unauthorized-domain':
            setAuthError(
              `This domain (${window.location.hostname}) is not authorized in Firebase Authentication. Open the app in a new tab or add it in Firebase Console → Authentication → Settings → Authorized domains.`
            );
            break;
          default:
            setAuthError(`Google Sign-In failed (${error.code}): ${error.message}`);
        }
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to connect to Google Drive.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleAdminSignInNoDriveScope = async () => {
    if (signingIn) return;
    setSigningIn(true);
    setAuthError(null);
    setErrorMsg(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setSignedInEmail(result.user.email || null);
    } catch (error) {
      if (error instanceof FirebaseError) {
        if (error.code === 'auth/popup-blocked') {
          setAuthError(
            'Your browser blocked the Google sign-in popup. Allow popups or open this app in a new tab and try again.'
          );
        } else if (
          error.code === 'auth/popup-closed-by-user' ||
          error.code === 'auth/cancelled-popup-request'
        ) {
          setAuthError('Sign-in was closed before finishing. Please try again.');
        } else {
          setAuthError(`Google Sign-In failed (${error.code}): ${error.message}`);
        }
      } else {
        setAuthError(error instanceof Error ? error.message : 'Unable to sign in.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLinkPublicDriveFolder = async () => {
    const folderId = extractDriveFolderIdFromInput(publicFolderUrl);
    if (!folderId) {
      setErrorMsg(
        'Please paste a valid Google Drive folder link (e.g. https://drive.google.com/drive/folders/...).'
      );
      return;
    }
    setLoadingPublic(true);
    setErrorMsg(null);
    setStatusMessage(null);

    try {
      const res = await fetch(
        `/api/gallery/public-drive-folder?folderId=${encodeURIComponent(folderId)}&category=${encodeURIComponent(defaultCategory)}`
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        folderName?: string;
        items?: SavedGalleryItem[];
        error?: string;
      };

      if (!res.ok || !data.ok || !Array.isArray(data.items) || data.items.length === 0) {
        setErrorMsg(
          data.error ||
            'Could not read files from that folder. Make sure sharing is set to "Anyone with the link" → "Viewer".'
        );
        return;
      }

      const items = data.items;
      const folderName = data.folderName || 'Google Drive Gallery';
      onImported(items);

      if (auth.currentUser) {
        const authHeaders = await getAuthHeaders(accessToken);
        await fetch('/api/gallery/manifest', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
          body: JSON.stringify({ items }),
        }).catch(() => {
          // Non-fatal if static host
        });

        await persistGalleryToFirestore(items, true);
        await setDoc(doc(db, 'galleryConfig', 'public'), {
          folderId,
          folderUrl: `https://drive.google.com/drive/folders/${folderId}`,
          folderName: folderName.slice(0, 150),
          updatedAt: serverTimestamp(),
        });
        setStatusMessage(
          `Saved ${items.length} permanent Google Drive images from "${folderName}"! Visitors will now load them automatically with zero sign-in or re-sync.`
        );
      } else {
        setStatusMessage(
          `Loaded ${items.length} images from "${folderName}" for preview. Sign in as Admin (no Drive permission needed) and click again to save this folder permanently for all visitors.`
        );
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to load images from that Google Drive folder.'
      );
    } finally {
      setLoadingPublic(false);
    }
  };

  const handleSavePermanentDriveLinksFromOAuth = async () => {
    if (!selectedFolder || files.length === 0 || importing) return;
    setImporting(true);
    setErrorMsg(null);
    setStatusMessage(null);

    try {
      const items: SavedGalleryItem[] = files.map((file, idx) => ({
        id: `drive_${file.id}`.slice(0, 128),
        title: formatTitleFromFilename(file.name),
        caption: selectedFolder.name || 'Google Drive Gallery',
        category: inferCategoryFromFilename(file.name, defaultCategory),
        imageUrl: `https://drive.google.com/thumbnail?id=${file.id}&sz=w1200`,
        driveFileId: file.id,
        webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
        sortOrder: idx,
      }));

      const authHeaders = await getAuthHeaders(accessToken);
      await fetch('/api/gallery/manifest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ items }),
      }).catch(() => {
        // Non-fatal
      });

      await persistGalleryToFirestore(items, true);
      if (auth.currentUser) {
        await setDoc(doc(db, 'galleryConfig', 'public'), {
          folderId: selectedFolder.id,
          folderUrl: `https://drive.google.com/drive/folders/${selectedFolder.id}`,
          folderName: selectedFolder.name.slice(0, 150),
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Non-fatal
        });
      }

      onImported(items);
      setStatusMessage(
        `Saved ${items.length} permanent Google Drive links from "${selectedFolder.name}"! Make sure the folder is shared as "Anyone with the link → Viewer" so visitors can view every photo without signing in.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to save permanent Google Drive links.'
      );
    } finally {
      setImporting(false);
    }
  };

  const handleImportAllFromDrive = async () => {
    if (!accessToken || !selectedFolder || files.length === 0 || importing) return;

    setImporting(true);
    setErrorMsg(null);
    setStatusMessage(null);
    setProgress({ done: 0, total: files.length, failed: 0 });

    const importedItems: SavedGalleryItem[] = [];
    let completed = 0;
    let failed = 0;
    let firstErrorReason: string | null = null;
    const BATCH_SIZE = 4;

    try {
      const authHeaders = await getAuthHeaders(accessToken);

      for (let start = 0; start < files.length; start += BATCH_SIZE) {
        const chunk = files.slice(start, start + BATCH_SIZE);

        const chunkResults = await Promise.all(
          chunk.map(async (file, offset) => {
            const sortOrder = start + offset;
            try {
              const res = await fetch('/api/gallery/import-file', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  ...authHeaders,
                },
                body: JSON.stringify({
                  fileId: file.id,
                  fileName: file.name,
                  mimeType: file.mimeType,
                  thumbnailLink: file.thumbnailLink || '',
                }),
              });

              if (res.status === 401) {
                throw new Error('AUTH_EXPIRED');
              }

              const data = (await res.json().catch(() => ({}))) as {
                ok?: boolean;
                imageUrl?: string;
                error?: string;
              };

              if (!res.ok || !data.ok || !data.imageUrl) {
                throw new Error(data.error || `Server returned HTTP ${res.status}`);
              }

              const item: SavedGalleryItem = {
                id: `drive_${file.id}`.slice(0, 128),
                title: formatTitleFromFilename(file.name),
                caption: `Imported from ${selectedFolder.name}`,
                category: inferCategoryFromFilename(file.name, defaultCategory),
                imageUrl: data.imageUrl,
                driveFileId: file.id,
                webViewLink: file.webViewLink || '',
                sortOrder,
              };
              return { ok: true as const, item };
            } catch (err) {
              if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
                throw err;
              }
              const msg = err instanceof Error ? err.message : 'Unknown error';
              if (!firstErrorReason) firstErrorReason = `${file.name}: ${msg}`;
              return { ok: false as const };
            } finally {
              completed += 1;
              setProgress({ done: completed, total: files.length, failed });
            }
          })
        );

        for (const r of chunkResults) {
          if (r.ok) {
            importedItems.push(r.item);
          } else {
            failed += 1;
          }
        }
        setProgress({ done: completed, total: files.length, failed });
      }

      if (importedItems.length === 0) {
        setErrorMsg(
          firstErrorReason
            ? `Import failed: ${firstErrorReason}`
            : 'No images could be saved. Please sign in as sammohanty141@gmail.com and try again.'
        );
        return;
      }

      // Persist manifest on server
      await fetch('/api/gallery/manifest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ items: importedItems }),
      });

      // Persist metadata in Firestore /galleryItems
      try {
        await persistGalleryToFirestore(importedItems);
      } catch (fsErr) {
        console.warn('Firestore gallery sync warning (local manifest saved):', fsErr);
      }

      onImported(importedItems);
      setStatusMessage(
        failed > 0
          ? `Saved ${importedItems.length} of ${files.length} images to your website Gallery (${failed} skipped${firstErrorReason ? ` — e.g. ${firstErrorReason}` : ''}).`
          : `Successfully imported and saved all ${importedItems.length} images to your website Gallery!`
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        clearDriveAccessToken();
        setAccessToken(null);
        setAuthError('Your Google Drive session expired during import. Please sign in again.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while saving gallery images.'
        );
      }
    } finally {
      setImporting(false);
    }
  };

  const handleLocalUploadChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files ? Array.from(event.target.files) : [];
    event.target.value = '';
    if (selectedFiles.length === 0 || importing) return;

    setImporting(true);
    setErrorMsg(null);
    setStatusMessage(null);
    setProgress({ done: 0, total: selectedFiles.length, failed: 0 });

    const uploadedItems: SavedGalleryItem[] = [];
    let failed = 0;
    let firstErrorReason: string | null = null;

    try {
      const authHeaders = await getAuthHeaders(accessToken);

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        try {
          const buffer = await file.arrayBuffer();
          const res = await fetch('/api/gallery/upload-binary', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              'X-File-Name': encodeURIComponent(file.name),
              'X-Default-Category': defaultCategory,
              ...authHeaders,
            },
            body: buffer,
          });

          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            items?: SavedGalleryItem[];
            failed?: number;
            error?: string;
          };

          if (res.status === 401) {
            throw new Error('AUTH_EXPIRED');
          }

          if (!res.ok || !data.ok || !Array.isArray(data.items)) {
            throw new Error(data.error || `Upload failed (HTTP ${res.status})`);
          }

          for (const item of data.items) {
            uploadedItems.push({ ...item, sortOrder: uploadedItems.length });
          }
          if (typeof data.failed === 'number') {
            failed += data.failed;
          }
        } catch (err) {
          if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
            throw err;
          }
          failed += 1;
          const msg = err instanceof Error ? err.message : 'Upload failed';
          if (!firstErrorReason) firstErrorReason = `${file.name}: ${msg}`;
        } finally {
          setProgress({ done: i + 1, total: selectedFiles.length, failed });
        }
      }

      if (uploadedItems.length === 0) {
        setErrorMsg(
          firstErrorReason
            ? `Upload failed: ${firstErrorReason}`
            : 'No readable PDF or image files were found in your upload.'
        );
        return;
      }

      // Merge with existing manifest items (replace duplicates by id)
      const manifestRes = await fetch('/api/gallery/manifest');
      const existingData = manifestRes.ok
        ? ((await manifestRes.json()) as { items?: SavedGalleryItem[] })
        : { items: [] };
      const existingList = Array.isArray(existingData.items) ? existingData.items : [];

      const byId = new Map<string, SavedGalleryItem>();
      for (const item of existingList) byId.set(item.id, item);
      for (const item of uploadedItems) byId.set(item.id, item);
      const merged = Array.from(byId.values()).map((item, idx) => ({
        ...item,
        sortOrder: idx,
      }));

      await fetch('/api/gallery/manifest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ items: merged }),
      });

      try {
        await persistGalleryToFirestore(merged);
      } catch (fsErr) {
        console.warn('Firestore sync warning (local manifest saved):', fsErr);
      }

      onImported(merged);
      setStatusMessage(
        failed > 0
          ? `Saved ${uploadedItems.length} gallery image${uploadedItems.length === 1 ? '' : 's'} (${failed} skipped).`
          : `Successfully uploaded and saved ${uploadedItems.length} gallery image${uploadedItems.length === 1 ? '' : 's'}!`
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        clearDriveAccessToken();
        setAccessToken(null);
        setAuthError('Your Google session expired. Please sign in again.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to upload files right now.'
        );
      }
    } finally {
      setImporting(false);
    }
  };

  const handleConfirmClearGallery = async () => {
    if (!isAuthenticated || clearing) return;
    setClearing(true);
    setErrorMsg(null);
    try {
      const authHeaders = await getAuthHeaders(accessToken);
      try {
        const snap = await getDocs(collection(db, 'galleryItems'));
        const docs = snap.docs;
        for (let i = 0; i < docs.length; i += 50) {
          const batch = writeBatch(db);
          for (const d of docs.slice(i, i + 50)) {
            batch.delete(d.ref);
          }
          await batch.commit();
        }
      } catch (fsErr) {
        console.warn('Firestore clear warning:', fsErr);
      }

      await fetch('/api/gallery/manifest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ items: [] }),
      });
      onImported([]);
      setConfirmClearOpen(false);
      setStatusMessage('Cleared saved gallery items from your website.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to clear saved gallery items.');
    } finally {
      setClearing(false);
    }
  };

  const progressPercent =
    progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import Gallery PDF Images"
      onClick={() => {
        if (!importing && !clearing) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Gallery Manager
            </p>
            <h2 className="font-display text-lg font-bold text-[#0B172A] dark:text-white">
              Import Gallery PDF Images
            </h2>
          </div>

          <button
            type="button"
            disabled={importing || clearing}
            onClick={onClose}
            aria-label="Close gallery importer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Session Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] px-4 py-3 text-xs">
              {isAuthenticated ? (
                <span className="text-slate-600 dark:text-slate-300">
                  Signed in
                  {signedInEmail ? (
                    <>
                      {' '}
                      as{' '}
                      <strong className="text-[#0B172A] dark:text-white">{signedInEmail}</strong>
                    </>
                  ) : null}
                  {!accessToken ? (
                    <span className="ml-1.5 text-emerald-700 dark:text-emerald-400">
                      (No Drive permission needed)
                    </span>
                  ) : null}
                </span>
              ) : (
                <span className="text-slate-600 dark:text-slate-300">
                  Paste a shared Google Drive folder link below to load images permanently without Drive permissions.
                </span>
              )}

              <div className="flex items-center gap-3">
                {!auth.currentUser && (
                  <button
                    type="button"
                    disabled={signingIn || importing || loadingPublic}
                    onClick={() => void handleAdminSignInNoDriveScope()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-3 py-1.5 font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] disabled:opacity-50 cursor-pointer"
                  >
                    <span>
                      {signingIn ? 'Signing in...' : 'Admin Sign-In (No Drive Permission)'}
                    </span>
                  </button>
                )}

                {isAuthenticated && existingCount > 0 && (
                  <button
                    type="button"
                    disabled={importing || clearing}
                    onClick={() => setConfirmClearOpen(true)}
                    className="inline-flex items-center gap-1.5 font-semibold text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear Saved Gallery ({existingCount})</span>
                  </button>
                )}
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                  aria-hidden="true"
                />
                <div className="space-y-2">
                  <p>{authError}</p>
                  <a
                    href={typeof window !== 'undefined' ? window.location.href : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] underline underline-offset-2"
                  >
                    <span>Open app in a new tab</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {/* Source Tabs: Public Drive Link vs Drive Sign-In (Private) vs Upload ZIP/PDFs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-1">
              <button
                type="button"
                disabled={importing || loadingPublic}
                onClick={() => {
                  setActiveTab('public');
                  setErrorMsg(null);
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'public'
                    ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                <Link2 className="h-4 w-4" aria-hidden="true" />
                <span>Public Drive Link</span>
              </button>
              <button
                type="button"
                disabled={importing || loadingPublic}
                onClick={() => {
                  setActiveTab('drive');
                  setErrorMsg(null);
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'drive'
                    ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <span>Drive Sign-In (Private)</span>
              </button>
              <button
                type="button"
                disabled={importing || loadingPublic}
                onClick={() => {
                  setActiveTab('upload');
                  setErrorMsg(null);
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'upload'
                    ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#0B172A] dark:hover:text-white'
                }`}
              >
                <FileArchive className="h-4 w-4" aria-hidden="true" />
                <span>Upload ZIP / PDFs</span>
              </button>
            </div>

            {activeTab === 'public' ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-6 space-y-5">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0B172A] dark:text-white">
                    Link a Public Google Drive Folder (One-Time Setup)
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    In Google Drive, open your gallery folder → click <strong>Share</strong> → set General access to{' '}
                    <strong>Anyone with the link</strong> → <strong>Viewer</strong>. Paste the folder link below once.
                    Images load directly from Google Drive on both this preview and Netlify—no Drive permissions or re-syncing needed.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="public-drive-folder-url"
                      className="block text-xs font-semibold text-[#0B172A] dark:text-slate-200"
                    >
                      Google Drive Folder Link or Folder ID
                    </label>
                    <input
                      id="public-drive-folder-url"
                      type="text"
                      value={publicFolderUrl}
                      onChange={(e) => setPublicFolderUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !loadingPublic) {
                          void handleLinkPublicDriveFolder();
                        }
                      }}
                      placeholder="https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOp..."
                      className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-3.5 py-2.5 text-sm text-[#0B172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="public-gallery-category"
                        className="text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Default Category:
                      </label>
                      <select
                        id="public-gallery-category"
                        disabled={loadingPublic}
                        value={defaultCategory}
                        onChange={(e) =>
                          setDefaultCategory(e.target.value as SavedGalleryCategory)
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-2.5 py-1.5 text-xs font-semibold text-[#0B172A] dark:text-white"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      disabled={loadingPublic || !publicFolderUrl.trim()}
                      onClick={() => void handleLinkPublicDriveFolder()}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                    >
                      {loadingPublic ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Link2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>
                        {loadingPublic
                          ? 'Loading from Google Drive...'
                          : auth.currentUser
                            ? 'Load & Save Permanently'
                            : 'Preview from Google Drive'}
                      </span>
                    </button>
                  </div>

                  {!auth.currentUser && (
                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      Tip: You can preview right now without signing in. To save this folder permanently for all website visitors, click <strong>Admin Sign-In (No Drive Permission)</strong> above using <strong className="text-slate-700 dark:text-slate-200">sammohanty141@gmail.com</strong> before clicking Save.
                    </p>
                  )}
                </div>
              </div>
            ) : activeTab === 'drive' ? (
                !accessToken ? (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-6 text-center">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Use this option only if your folder is <strong>Private</strong>. Grant one-time read-only access to browse your Drive and save permanent links.
                    </p>
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={() => void handleGoogleDriveSignIn()}
                      className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                    >
                      <FolderOpen className="h-4 w-4" aria-hidden="true" />
                      <span>{signingIn ? 'Connecting...' : 'Connect Google Drive'}</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Folder Search or Paste Drive Folder URL */}
                    <div>
                      <label
                        htmlFor="drive-folder-search"
                        className="block text-sm font-medium text-[#0B172A] dark:text-slate-200"
                      >
                        Search Google Drive Folder or Paste Folder Link
                      </label>
                      <div className="mt-2 flex gap-2">
                        <div className="relative flex-1">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            id="drive-folder-search"
                            type="text"
                            value={folderQuery}
                            onChange={(e) => setFolderQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && accessToken) {
                                void runFolderSearch(accessToken, folderQuery, true);
                              }
                            }}
                            placeholder="Gallery PDF Images or https://drive.google.com/drive/folders/..."
                            className="block w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] pl-9 pr-3.5 py-2 text-sm text-[#0B172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={loadingFolders || importing}
                          onClick={() => void runFolderSearch(accessToken, folderQuery, true)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#060E1D] px-4 py-2 text-sm font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] disabled:opacity-50 cursor-pointer"
                        >
                          <RefreshCw
                            className={`h-4 w-4 ${loadingFolders ? 'animate-spin' : ''}`}
                            aria-hidden="true"
                          />
                          <span>Find</span>
                        </button>
                      </div>

                      {loadingFolders ? (
                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          Searching your Google Drive folders...
                        </p>
                      ) : folders.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {folders.slice(0, 15).map((folder) => {
                            const active = selectedFolder?.id === folder.id;
                            return (
                              <button
                                key={folder.id}
                                type="button"
                                disabled={importing}
                                onClick={() => void loadFolderContents(accessToken, folder)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#1D4ED8] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]'
                                    : 'border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#060E1D] text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
                                }`}
                              >
                                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{folder.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          No folders matched. Paste the Google Drive folder URL directly above, or switch to the <strong>Upload ZIP / PDFs</strong> tab.
                        </p>
                      )}
                    </div>

                    {/* Selected Folder File Summary & Import Controls */}
                    {selectedFolder && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-5">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                              Selected Folder
                            </p>
                            <h3 className="mt-0.5 font-display text-base font-bold text-[#0B172A] dark:text-white">
                              {selectedFolder.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                              {loadingFiles
                                ? 'Scanning folder for PDF and image files...'
                                : `${files.length} PDF / image file${files.length === 1 ? '' : 's'} ready to import`}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <label
                              htmlFor="default-gallery-category"
                              className="text-xs font-medium text-slate-600 dark:text-slate-400"
                            >
                              Default Category:
                            </label>
                            <select
                              id="default-gallery-category"
                              disabled={importing}
                              value={defaultCategory}
                              onChange={(e) =>
                                setDefaultCategory(e.target.value as SavedGalleryCategory)
                              }
                              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-2.5 py-1.5 text-xs font-semibold text-[#0B172A] dark:text-white"
                            >
                              {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Subfolders inside selected folder */}
                        {!loadingFiles && subfolders.length > 0 && (
                          <div className="mt-4">
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                              Subfolders inside {selectedFolder.name}:
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {subfolders.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  disabled={importing}
                                  onClick={() => void loadFolderContents(accessToken, sub)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-3 py-1.5 text-xs font-semibold text-[#0B172A] dark:text-white hover:border-[#2563EB] cursor-pointer"
                                >
                                  <FolderOpen className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                                  <span>{sub.name}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* File List Preview */}
                        {!loadingFiles && files.length > 0 && (
                          <div className="mt-4 max-h-40 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] divide-y divide-slate-100 dark:divide-slate-800">
                            {files.slice(0, 15).map((f, index) => (
                              <div
                                key={f.id}
                                className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                                  <span className="truncate text-slate-700 dark:text-slate-200">
                                    {index + 1}. {f.name}
                                  </span>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                                  {f.mimeType.includes('pdf') || f.name.toLowerCase().endsWith('.pdf')
                                    ? 'PDF'
                                    : 'IMG'}
                                </span>
                              </div>
                            ))}
                            {files.length > 15 && (
                              <div className="px-3 py-2 text-center text-xs text-slate-500 dark:text-slate-400">
                                + {files.length - 15} more files in this folder
                              </div>
                            )}
                          </div>
                        )}

                        {/* Progress Bar */}
                        {importing && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                              <span className="inline-flex items-center gap-1.5">
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" aria-hidden="true" />
                                Saving {progress.done} of {progress.total} images...
                              </span>
                              <span>{progressPercent}%</span>
                            </div>
                            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            disabled={loadingFiles || files.length === 0 || importing}
                            onClick={() => void handleSavePermanentDriveLinksFromOAuth()}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
                          >
                            <Link2 className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {importing
                                ? 'Saving Links...'
                                : `Save ${files.length} Permanent Drive Link${files.length === 1 ? '' : 's'} (No Re-Sync)`}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={loadingFiles || files.length === 0 || importing}
                            onClick={() => void handleImportAllFromDrive()}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] hover:border-[#2563EB] disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors cursor-pointer"
                          >
                            <UploadCloud className="h-4 w-4" aria-hidden="true" />
                            <span>Download Local Copies</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )
              ) : (
                /* Direct ZIP / PDFs Upload Tab */
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0B172A] dark:text-white">
                        Upload ZIP Folder or PDF / Image Files
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        Select your <strong>.zip</strong> folder containing up to 200 PDF images (up to 80 MB), or select multiple <strong>.pdf</strong>, <strong>.jpg</strong>, or <strong>.png</strong> files at once.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="upload-gallery-category"
                        className="text-xs font-medium text-slate-600 dark:text-slate-400"
                      >
                        Category:
                      </label>
                      <select
                        id="upload-gallery-category"
                        disabled={importing}
                        value={defaultCategory}
                        onChange={(e) =>
                          setDefaultCategory(e.target.value as SavedGalleryCategory)
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-2.5 py-1.5 text-xs font-semibold text-[#0B172A] dark:text-white"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <label className="mt-5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] p-8 text-center hover:border-[#2563EB] transition-colors cursor-pointer">
                    <FileArchive className="h-9 w-9 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
                    <span className="mt-3 text-sm font-semibold text-[#0B172A] dark:text-white">
                      {importing ? 'Converting & Saving Images...' : 'Choose ZIP Folder or PDF / Image Files'}
                    </span>
                    <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Supports .zip archives (97 PDFs in one upload) as well as individual .pdf, .jpg, .png, .webp files
                    </span>
                    <input
                      type="file"
                      accept=".zip,.pdf,.jpg,.jpeg,.png,.webp,application/zip,application/pdf,image/*"
                      multiple
                      disabled={importing}
                      onChange={(e) => void handleLocalUploadChange(e)}
                      className="sr-only"
                    />
                  </label>

                  {importing && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" aria-hidden="true" />
                          Processing file {Math.min(progress.done + 1, progress.total)} of {progress.total}...
                        </span>
                        <span>{progressPercent}%</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                          style={{ width: `${Math.max(10, progressPercent)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Success & Error Notices */}
              {statusMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Explicit Confirmation Box for Destructive Clear */}
              {confirmClearOpen && (
                <div className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/50 p-4">
                  <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                    Clear all {existingCount} saved gallery images from the website?
                  </p>
                  <p className="mt-1 text-xs text-red-800 dark:text-red-300">
                    This removes the imported gallery records from your website (your original files in Google Drive are never touched).
                  </p>
                  <div className="mt-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={clearing}
                      onClick={() => void handleConfirmClearGallery()}
                      className="rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      {clearing ? 'Clearing...' : 'Confirm Clear'}
                    </button>
                    <button
                      type="button"
                      disabled={clearing}
                      onClick={() => setConfirmClearOpen(false)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
        </div>
      </div>
    </div>
  );
}
