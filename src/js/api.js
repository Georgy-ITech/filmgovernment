// ==========================================================================
// FilmGovernment — api.js
// Replace TMDB_TOKEN with your API Read Access Token from themoviedb.org
// ==========================================================================

const TMDB_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzNTM1MDcxYjJkZDE2NzYxMmM1ODNhZTNlZTMzM2Y5OSIsIm5iZiI6MTc4MjU1OTcyMC40OTMsInN1YiI6IjZhM2ZiM2U4MTA2NzQyYjQxYzM3ZjJmMSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.1gf3AkLYjezUzvU2flAcd8PX7KpbK5m3298EM-Q2Two";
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
