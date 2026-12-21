/**
 * LandCore product catalog (/vi/catalog, /en/catalog) – THE ONE PLACE TO UPDATE when the PDFs or covers are replaced.
 * Files live in web/public/documents/ and web/public/images/catalog/ (see LANDCORE-CATALOG-DEPLOYMENT.md).
 *
 * - `version`: bump it whenever a PDF is replaced under the same name; links carry `?v=<version>` so browsers and CDNs
 *   fetch the new file instead of a cached copy (the /documents/ files are cached for a day).
 * - `pages`: page count of that language's catalog (Digital and Print have the same pages).
 * - `sizeMB`: file size in megabytes, shown next to the download buttons (e.g. `ls -l` bytes / 1048576, one decimal).
 * - `cover`: ~1200px wide cover image (also the og:image of the page), `coverSmall`: ~600px thumbnail; `coverSize` is the
 *   pixel size of `cover` (width, height) for layout and Open Graph.
 */
export type CatalogLang = 'vi' | 'en';
export type CatalogEdition = 'digital' | 'print';

export interface CatalogFile { file: string; sizeMB: number }
export interface CatalogEditionInfo {
  pages: number;
  cover: string;
  coverSmall: string;
  coverSize: [number, number];
  /** Screen edition (smaller, linked) – used by "View online" and the main download button. */
  digital: CatalogFile;
  /** Print edition (high quality, for professional printing) – the secondary download link. */
  print: CatalogFile;
}

export const catalog: { version: string; updated: string; editions: Record<CatalogLang, CatalogEditionInfo> } = {
  version: '2026-12-21',
  updated: '2026-12-21',
  editions: {
    vi: {
      pages: 24,
      cover: '/images/catalog/catalog-cover-vi.webp',
      coverSmall: '/images/catalog/catalog-cover-vi-600.webp',
      coverSize: [1200, 1698],
      digital: { file: '/documents/LandCore-Product-Catalog-VI-Digital.pdf', sizeMB: 6.1 },
      print: { file: '/documents/LandCore-Product-Catalog-VI.pdf', sizeMB: 7.2 },
    },
    en: {
      pages: 24,
      cover: '/images/catalog/catalog-cover-en.webp',
      coverSmall: '/images/catalog/catalog-cover-en-600.webp',
      coverSize: [1200, 1698],
      digital: { file: '/documents/LandCore-Product-Catalog-EN-Digital.pdf', sizeMB: 6.0 },
      print: { file: '/documents/LandCore-Product-Catalog-EN.pdf', sizeMB: 7.1 },
    },
  },
};

/** URL of a catalog PDF with the cache-busting version. */
export const catalogHref = (lang: CatalogLang, edition: CatalogEdition) => `${catalog.editions[lang][edition].file}?v=${catalog.version}`;
/** File name offered by the download attribute (same as on disk). */
export const catalogFileName = (lang: CatalogLang, edition: CatalogEdition) => catalog.editions[lang][edition].file.split('/').pop()!;
/** "8.4 MB" / "8,4 MB" in the page's language. */
export const formatSize = (mb: number, uiLocale: CatalogLang) =>
  `${mb.toLocaleString(uiLocale === 'vi' ? 'vi-VN' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
