import type { ArticleKey } from '../../i18n/routes';
import type { ArticleLocaleEntry } from '../articles';
import list from 'virtual:article-meta-en';

/** EN view of the resource-centre articles (source: src/content/articles/*.json, bodies excluded). */
export const articles: Record<ArticleKey, ArticleLocaleEntry> = Object.fromEntries((list as ArticleLocaleEntry[]).map(a => [a.key, a]));
