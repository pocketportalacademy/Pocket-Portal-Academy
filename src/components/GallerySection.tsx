import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderSync,
  Image as ImageIcon,
  Maximize2,
  X,
} from 'lucide-react';
import { GalleryCategory, GalleryItem, isPlaceholder, siteConfig } from '../config/siteConfig';
import {
  extractDriveFolderIdFromInput,
  type SavedGalleryCategory,
  type SavedGalleryItem,
} from '../services/googleDriveAuth';
import { Reveal } from './Reveal';

const DriveGalleryImportModal = lazy(() =>
  import('./DriveGalleryImportModal').then((m) => ({ default: m.DriveGalleryImportModal }))
);

const PAGE_SIZE = 12;

interface DisplayGalleryItem extends GalleryItem {
  webViewLink?: string;
}

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [savedItems, setSavedItems] = useState<SavedGalleryItem[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Load gallery permanently with ZERO link pasting, ZERO permissions, and ZERO re-syncing:
  // 1) Bundled static manifest (/assets/gallery-manifest.json) -> instant on AI Studio & Netlify
  // 2) Live server manifest or Firestore /galleryItems (if admin updates photos later)
  // 3) Live public Drive folder endpoint fallback
  useEffect(() => {
    let cancelled = false;

    async function loadSavedGallery() {
      let staticItems: SavedGalleryItem[] = [];
      let manifestItems: SavedGalleryItem[] = [];
      let firestoreItems: SavedGalleryItem[] = [];
      let configFolderId: string | null = extractDriveFolderIdFromInput(
        siteConfig.gallery.publicDriveFolderUrl || ''
      );

      // Step 1: Load bundled static manifest of permanent Google Drive links (instant & zero-auth)
      try {
        const staticRes = await fetch('/assets/gallery-manifest.json');
        const staticCt = staticRes.headers.get('content-type') || '';
        if (staticRes.ok && staticCt.includes('application/json') && !cancelled) {
          const data = (await staticRes.json()) as { items?: SavedGalleryItem[] };
          if (Array.isArray(data.items) && data.items.length > 0) {
            staticItems = data.items;
            setSavedItems(staticItems);
          }
        }
      } catch {
        // Continue to live sources
      }

      // Step 2: Check local manifest override (if server has newer permanent Drive links)
      try {
        const res = await fetch('/api/gallery/manifest');
        const ct = res.headers.get('content-type') || '';
        if (res.ok && ct.includes('application/json') && !cancelled) {
          const data = (await res.json()) as { items?: SavedGalleryItem[] };
          if (Array.isArray(data.items) && data.items.length > 0) {
            manifestItems = data.items;
            if (manifestItems.some((item) => item.imageUrl.startsWith('https://'))) {
              setSavedItems(manifestItems);
              return;
            }
          }
        }
      } catch {
        // Continue to Firestore
      }

      // Step 3: Check Firestore for newer permanent Drive links or updated public folder ID
      try {
        const [{ collection, doc, getDoc, getDocs, limit, orderBy, query }, { db }] =
          await Promise.all([import('firebase/firestore'), import('../firebase')]);

        const q = query(
          collection(db, 'galleryItems'),
          orderBy('sortOrder', 'asc'),
          limit(250)
        );
        const snap = await getDocs(q);
        if (!cancelled && !snap.empty) {
          firestoreItems = snap.docs.map((d, idx) => {
            const data = d.data();
            const cat = (
              ['Workshops', 'FDPs', 'Corporate', 'Students', 'Events'].includes(
                String(data.category)
              )
                ? String(data.category)
                : 'Events'
            ) as SavedGalleryCategory;

            return {
              id: d.id,
              title: String(data.title ?? `Gallery Image ${idx + 1}`),
              caption: String(data.caption ?? ''),
              category: cat,
              imageUrl: String(data.imageUrl ?? ''),
              driveFileId: String(data.driveFileId ?? ''),
              webViewLink: String(data.webViewLink ?? ''),
              sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : idx,
            };
          });

          const hasPermanentUrls = firestoreItems.some((item) =>
            item.imageUrl.startsWith('https://')
          );
          if (hasPermanentUrls) {
            setSavedItems(firestoreItems);
            return;
          }
        }

        const cfgSnap = await getDoc(doc(db, 'galleryConfig', 'public'));
        if (cfgSnap.exists()) {
          const cfgData = cfgSnap.data();
          if (typeof cfgData.folderId === 'string' && cfgData.folderId.trim().length >= 10) {
            configFolderId = cfgData.folderId.trim();
          }
        }
      } catch {
        // Continue cleanly with staticItems
      }

      // If we already loaded the permanent bundled Drive manifest, keep it rendered unless live folder differs
      if (staticItems.length > 0) return;

      // Step 4: Fallback auto-load from configured public Google Drive folder (no OAuth ever needed)
      if (configFolderId && !cancelled) {
        try {
          const driveRes = await fetch(
            `/api/gallery/public-drive-folder?folderId=${encodeURIComponent(configFolderId)}`
          );
          const ct = driveRes.headers.get('content-type') || '';
          if (driveRes.ok && ct.includes('application/json') && !cancelled) {
            const data = (await driveRes.json()) as { ok?: boolean; items?: SavedGalleryItem[] };
            if (data.ok && Array.isArray(data.items) && data.items.length > 0) {
              setSavedItems(data.items);
              return;
            }
          }
        } catch {
          // Fall through to any manifest/firestore entries
        }
      }

      if (cancelled) return;
      if (manifestItems.length > 0) {
        setSavedItems(manifestItems);
      } else if (firestoreItems.length > 0) {
        setSavedItems(firestoreItems);
      }
    }

    void loadSavedGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  const allItems: DisplayGalleryItem[] = useMemo(() => {
    if (savedItems.length > 0) {
      return savedItems.map((item) => ({
        id: item.id,
        category: item.category,
        title: item.title,
        caption: item.caption || 'Pocket Portal Academy Gallery',
        imageUrl: item.imageUrl,
        placeholderLabel: item.title,
        webViewLink: item.webViewLink,
      }));
    }
    return siteConfig.gallery.items;
  }, [savedItems]);

  const filteredItems: DisplayGalleryItem[] = useMemo(() => {
    if (activeCategory === 'All') return allItems;
    return allItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, allItems]);

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxIndex(null);
      } else if (event.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (event.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const handleCategorySelect = (category: GalleryCategory) => {
    setActiveCategory(category);
    setVisibleCount(PAGE_SIZE);
    setLightboxIndex(null);
  };

  return (
    <section
      id="gallery"
      className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#060E1D] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                {siteConfig.gallery.eyebrow}
                {savedItems.length > 0 ? ` · ${savedItems.length} Saved Photos` : ''}
              </p>
              <h2
                className="mt-2.5 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B172A] dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {siteConfig.gallery.headline}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {siteConfig.gallery.subheading}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              {/* Google Drive Import Action */}
              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#2563EB]/30 bg-[#2563EB]/10 hover:bg-[#2563EB]/15 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1D4ED8] dark:text-[#93C5FD] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <FolderSync className="h-4 w-4" aria-hidden="true" />
                <span>
                  {savedItems.length > 0
                    ? 'Manage Google Drive Gallery'
                    : 'Link Public Google Drive Folder'}
                </span>
              </button>

              {/* Category Filter Bar */}
              <div
                role="tablist"
                aria-label="Gallery categories"
                className="flex flex-wrap items-center gap-1.5"
              >
                {siteConfig.gallery.categories.map((cat) => {
                  const selected = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => handleCategorySelect(cat)}
                      className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                        selected
                          ? 'bg-[#0B172A] dark:bg-[#2563EB] text-white'
                          : 'border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] text-slate-700 dark:text-slate-300 hover:border-[#2563EB]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Gallery Grid */}
        {displayedItems.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No images in the <strong>{activeCategory}</strong> category yet. Select{' '}
              <button
                type="button"
                onClick={() => handleCategorySelect('All')}
                className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA] underline underline-offset-2 cursor-pointer"
              >
                All
              </button>{' '}
              to view all {allItems.length} gallery photos.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedItems.map((item, idx) => {
              const hasImage = !isPlaceholder(item.imageUrl) && !brokenImages[item.id];

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B172A] text-left transition-colors hover:border-[#2563EB] dark:hover:border-[#60A5FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B172A]">
                    {hasImage ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B172A] via-[#122340] to-[#1B3259] p-6 text-center">
                        <ImageIcon className="h-8 w-8 text-[#60A5FA]" aria-hidden="true" />
                        <p className="mt-3 font-mono text-xs text-slate-200">
                          {item.placeholderLabel}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Category: {item.category}
                        </p>
                      </div>
                    )}

                    <span
                      aria-hidden="true"
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-[#060E1D]/75 text-white opacity-80 transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 font-display text-sm sm:text-base font-semibold text-[#0B172A] dark:text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                      {item.caption}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Load More / Show All Pagination */}
        {hasMore && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0B172A] dark:bg-[#2563EB] hover:opacity-95 px-6 py-2.5 text-sm font-semibold text-white transition-opacity cursor-pointer"
            >
              Load More ({filteredItems.length - visibleCount} remaining)
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filteredItems.length)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#0B172A] hover:border-[#2563EB] px-5 py-2.5 text-sm font-semibold text-[#0B172A] dark:text-white transition-colors cursor-pointer"
            >
              Show All {filteredItems.length}
            </button>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/90 p-4 sm:p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0B172A] text-white shadow-2xl"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <p className="text-xs font-medium text-slate-300 tabular-nums">
                {activeLightboxItem.category} · {lightboxIndex + 1} / {filteredItems.length}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Media Area */}
            <div className="relative aspect-[16/10] w-full bg-[#060E1D]">
              {!isPlaceholder(activeLightboxItem.imageUrl) &&
              !brokenImages[activeLightboxItem.id] ? (
                <img
                  src={activeLightboxItem.imageUrl.replace('&sz=w1200', '&sz=w1600')}
                  alt={activeLightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <ImageIcon className="h-12 w-12 text-[#60A5FA]" aria-hidden="true" />
                  <p className="mt-4 font-mono text-sm text-slate-200">
                    {activeLightboxItem.placeholderLabel}
                  </p>
                  <p className="mt-2 max-w-md text-xs text-slate-400">
                    Use &ldquo;Import Gallery from Google Drive&rdquo; above to load your real photos here.
                  </p>
                </div>
              )}

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#060E1D]/80 text-white hover:bg-[#2563EB] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredItems.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#060E1D]/80 text-white hover:bg-[#2563EB] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Caption Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 px-6 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  {activeLightboxItem.title}
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  {activeLightboxItem.caption}
                </p>
              </div>
              {activeLightboxItem.webViewLink &&
                activeLightboxItem.webViewLink.startsWith('https://') && (
                  <a
                    href={activeLightboxItem.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors"
                  >
                    <span>View Original PDF</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Importer Modal (lazy-loaded only when opened) */}
      {importModalOpen && (
        <Suspense fallback={null}>
          <DriveGalleryImportModal
            open={importModalOpen}
            onClose={() => setImportModalOpen(false)}
            existingCount={savedItems.length}
            onImported={(items) => {
              setSavedItems(items);
              setBrokenImages({});
              setActiveCategory('All');
              setVisibleCount(PAGE_SIZE);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
