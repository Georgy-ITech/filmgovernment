// ==========================================================================
// FilmGovernment — storage.js  (favorites via localStorage)
// ==========================================================================

const KEY = "filmgovernment-favorites";

export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function isFavorite(id) {
  return getFavorites().some(f => f.id === id);
}

export function toggleFavorite(movie) {
  const favs = getFavorites();
  const idx = favs.findIndex(f => f.id === movie.id);
  if (idx === -1) {
    favs.push({ id: movie.id, title: movie.title, poster_path: movie.poster_path, vote_average: movie.vote_average });
  } else {
    favs.splice(idx, 1);
  }
  try { localStorage.setItem(KEY, JSON.stringify(favs)); } catch { /* silent */ }
  return idx === -1;
}
