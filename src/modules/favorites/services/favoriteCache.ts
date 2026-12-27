import { favoriteService } from './favoriteService';
import { subscribeAuthChanged } from '../../../utils/authEvents';

let favoriteSlugs: Set<string> | null = null;
let pending: Promise<Set<string>> | null = null;

export function loadFavoriteSlugs(): Promise<Set<string>> {
  if (favoriteSlugs) return Promise.resolve(new Set(favoriteSlugs));
  if (!pending) {
    pending = (async () => {
      const first = await favoriteService.list(1, 50);
      const rows = [...first.items];
      for (let page = 2; page <= (first.totalPages ?? 1); page += 1) {
        const next = await favoriteService.list(page, 50);
        rows.push(...next.items);
      }
      favoriteSlugs = new Set(rows.map((item) => item.movieSlug));
      return new Set(favoriteSlugs);
    })().finally(() => { pending = null; });
  }
  return pending;
}

export function invalidateFavoriteSlugs() {
  favoriteSlugs = null;
  pending = null;
  window.dispatchEvent(new Event('favorites-changed'));
}

subscribeAuthChanged(invalidateFavoriteSlugs);
