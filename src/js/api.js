// ==========================================================================
// FilmGovernment — api.js
//
// TMDB_TOKEN намеренно пустой: ключ нельзя коммитить в публичный репозиторий,
// в клиентской сборке он всё равно виден любому. Чтобы запустить проект,
// подставьте свой API Read Access Token из themoviedb.org → Settings → API.
//
// Учтите: api.themoviedb.org недоступен из России — DNS отдаёт 127.0.0.1
// независимо от выбранного резолвера. Без прокси или VPN приложение
// покажет штатное сообщение об ошибке загрузки.
// ==========================================================================

const TMDB_TOKEN = "";
const BASE_URL   = "https://api.themoviedb.org/3";
export const IMG_BASE = "https://image.tmdb.org/t/p/w500";
export const IMG_ORIG = "https://image.tmdb.org/t/p/original";

const headers = {
  Authorization: `Bearer ${TMDB_TOKEN}`,
  "Content-Type": "application/json",
};

async function request(endpoint, params = {}) {
  const url = new URL(BASE_URL + endpoint);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export function fetchTrending(lang = "ru-RU") {
  return request("/trending/movie/week", { language: lang });
}

export function fetchSearch(query, lang = "ru-RU") {
  return request("/search/movie", { query, language: lang, include_adult: false });
}

export function fetchMovie(id, lang = "ru-RU") {
  return request(`/movie/${id}`, { language: lang });
}

export function fetchMovieVideos(id) {
  return request(`/movie/${id}/videos`, { language: "en-US" });
}

export function fetchTrendingPage(page = 1, lang = "ru-RU") {
  return request("/trending/movie/week", { language: lang, page });
}
