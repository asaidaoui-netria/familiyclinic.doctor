import publicationData from './publications.js';
import {buildLibrary, searchIndexUrl} from '../lib/publication-library.js';

const LOCALES = ['en', 'fr', 'ar'];

function trimText(value, maxLength) {
  const clean = String(value || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return clean.slice(0, maxLength - 1).replace(/\s+\S*$/, '') + '…';
}

export default function publicationSearchIndices() {
  const library = buildLibrary(publicationData());

  return LOCALES.map(locale => {
    const articles = library.pages
      .filter(page => page.kind === 'article' && page.locale === locale)
      .map(page => ({
        kind: 'article',
        title: page.title,
        summary: trimText(page.summary, 140),
        category: page.category.title,
        url: page.permalink,
        readingMinutes: page.readingMinutes,
        keywords: trimText((page.toc || []).map(item => item.title).join(' · '), 180),
      }));

    const recipes = library.pages
      .filter(page => page.kind === 'recipe' && page.locale === locale)
      .map(page => ({
        kind: 'recipe',
        title: page.recipe.title,
        summary: trimText(page.recipe.goal || page.recipe.nutrition || page.description, 140),
        category: page.book.title,
        url: page.permalink,
        time: page.recipe.time,
        keywords: trimText((page.recipe.ingredients || []).join(', '), 180),
      }));

    return {
      locale,
      outputPath: searchIndexUrl(locale),
      items: [...articles, ...recipes],
    };
  });
}
