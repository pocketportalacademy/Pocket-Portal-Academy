import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import { auth } from '../firebase';

export const SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];

const driveProvider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  driveProvider.addScope(scope);
}
driveProvider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory token cache (never stored in localStorage or sessionStorage)
let cachedAccessToken: string | null = null;
let isSigningIn = false;

onAuthStateChanged(auth, (user) => {
  if (!user && !isSigningIn) {
    cachedAccessToken = null;
  }
});

export interface DriveFolder {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface DriveMediaFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  createdTime?: string;
}

export interface FolderContentsResult {
  files: DriveMediaFile[];
  subfolders: DriveFolder[];
}

export type SavedGalleryCategory =
  | 'Workshops'
  | 'FDPs'
  | 'Corporate'
  | 'Students'
  | 'Events';

export interface SavedGalleryItem {
  id: string;
  title: string;
  caption: string;
  category: SavedGalleryCategory;
  imageUrl: string;
  driveFileId: string;
  webViewLink: string;
  sortOrder: number;
}

export function getCachedDriveAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearDriveAccessToken(): void {
  cachedAccessToken = null;
}

export async function signInForGoogleDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, driveProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive access permission. Please try signing in again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function extractDriveFolderIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  const folderUrlMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]{10,128})/);
  if (folderUrlMatch) return folderUrlMatch[1];
  const idQueryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,128})/);
  if (idQueryMatch) return idQueryMatch[1];
  return null;
}

function escapeDriveQueryLiteral(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export async function fetchDriveFolderMetadata(
  accessToken: string,
  folderId: string
): Promise<DriveFolder> {
  const params = new URLSearchParams({
    fields: 'id,name,modifiedTime',
    supportsAllDrives: 'true',
  });
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (res.status === 401) {
    clearDriveAccessToken();
    throw new Error('AUTH_EXPIRED');
  }
  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Could not open folder (${res.status}): ${errBody.slice(0, 160)}`);
  }

  return (await res.json()) as DriveFolder;
}

export async function searchDriveFolders(
  accessToken: string,
  searchTerm: string
): Promise<DriveFolder[]> {
  const trimmed = searchTerm.trim();

  // If user pasted a direct Google Drive folder URL, fetch that folder directly
  const directId = extractDriveFolderIdFromInput(trimmed);
  if (directId) {
    const folder = await fetchDriveFolderMetadata(accessToken, directId);
    return [folder];
  }

  const baseFilter = "mimeType = 'application/vnd.google-apps.folder' and trashed = false";
  const q = trimmed
    ? `${baseFilter} and name contains '${escapeDriveQueryLiteral(trimmed)}'`
    : baseFilter;

  const params = new URLSearchParams({
    q,
    fields: 'files(id,name,modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: '30',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    clearDriveAccessToken();
    throw new Error('AUTH_EXPIRED');
  }

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Google Drive folder search failed (${res.status}): ${errBody.slice(0, 180)}`);
  }

  const data = (await res.json()) as { files?: DriveFolder[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function listFolderContents(
  accessToken: string,
  folderId: string
): Promise<FolderContentsResult> {
  const files: DriveMediaFile[] = [];
  const subfolders: DriveFolder[] = [];
  let pageToken: string | undefined;

  const q = `'${escapeDriveQueryLiteral(folderId)}' in parents and trashed = false`;

  do {
    const params = new URLSearchParams({
      q,
      fields: 'nextPageToken,files(id,name,mimeType,thumbnailLink,webViewLink,createdTime,modifiedTime)',
      orderBy: 'name_natural',
      pageSize: '200',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
    });

    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.status === 401) {
      clearDriveAccessToken();
      throw new Error('AUTH_EXPIRED');
    }

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Google Drive file listing failed (${res.status}): ${errBody.slice(0, 180)}`);
    }

    const data = (await res.json()) as {
      files?: Array<DriveMediaFile & { modifiedTime?: string }>;
      nextPageToken?: string;
    };

    if (Array.isArray(data.files)) {
      for (const item of data.files) {
        if (item.mimeType === 'application/vnd.google-apps.folder') {
          subfolders.push({
            id: item.id,
            name: item.name,
            modifiedTime: item.modifiedTime,
          });
        } else {
          const lower = (item.name || '').toLowerCase();
          const mime = (item.mimeType || '').toLowerCase();
          const isPdf = mime.includes('pdf') || lower.endsWith('.pdf');
          const isImg =
            mime.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(lower);
          if (isPdf || isImg) {
            files.push(item);
          }
        }
      }
    }
    pageToken = data.nextPageToken;
  } while (pageToken && files.length < 500);

  return { files, subfolders };
}

export function formatTitleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.(pdf|jpe?g|png|webp)$/i, '');
  const cleaned = withoutExt.replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return (cleaned || 'Gallery Image').slice(0, 200);
}

export function inferCategoryFromFilename(
  filename: string,
  fallback: SavedGalleryCategory
): SavedGalleryCategory {
  const lower = filename.toLowerCase();
  if (lower.includes('fdp') || lower.includes('faculty')) return 'FDPs';
  if (lower.includes('corporate') || lower.includes('mdp') || lower.includes('msme'))
    return 'Corporate';
  if (lower.includes('student') || lower.includes('campus') || lower.includes('university'))
    return 'Students';
  if (lower.includes('workshop') || lower.includes('training') || lower.includes('bootcamp'))
    return 'Workshops';
  return fallback;
}
