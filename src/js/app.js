// ==========================================================================
// FilmGovernment — app.js  (index.html)
// ==========================================================================

import { fetchTrendingPage, fetchSearch, IMG_BASE } from "./api.js";
import { getFavorites, isFavorite, toggleFavorite } from "./storage.js";
import { getLang, setLang, tmdbLang, translate, LANG_KEY } from "./i18n.js";

// ── DOM ──
const header       = document.getElementById("header");
const themeToggle  = document.getElementById("themeToggle");
const langRuBtn    = document.getElementById("langRu");
const langEnBtn    = document.getElementById("langEn");
const searchInput  = document.getElementById("searchInput");
const tabTrending  = document.getElementById("tabTrending");
const tabFavorites = document.getElementById("tabFavorites");
const panelTrending  = document.getElementById("panelTrending");
const panelFavorites = document.getElementById("panelFavorites");
const trendingGrid   = document.getElementById("trendingGrid");
const favoritesGrid  = document.getElementById("favoritesGrid");
const trendingCount  = document.getElementById("trendingCount");
const favoritesCount = document.getElementById("favoritesCount");
const trendingTitle  = document.getElementById("trendingTitle");
const favoritesTitle = document.getElementById("favoritesTitle");

// ── Theme ──
const THEME_KEY = "filmgovernment-theme";

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* silent */ }
}

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  applyTheme(stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
}

themeToggle.addEventListener("click", function () {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

// ── Language ──
function applyLang(lang) {
  setLang(lang);
  document.documentElement.lang = lang === "ru" ? "ru" : "en";
  langRuBtn.classList.toggle("is-active", lang === "ru");
  langEnBtn.classList.toggle("is-active", lang === "en");
  langRuBtn.setAttribute("aria-pressed", lang === "ru");
  langEnBtn.setAttribute("aria-pressed", lang === "en");
  searchInput.placeholder = translate("search_placeholder");
  trendingTitle.textContent = translate("trending");
  favoritesTitle.textContent = translate("favorites");
  document.getElementById("footerCopy").textContent = translate("tmdb_notice") + " · Портфолио-проект";
  // reload content in current language
  if (currentQuery) {
    doSearch(currentQuery);
  } else {
    loadTrending();
  }
  if (!panelFavorites.hidden) renderFavorites();
}

langRuBtn.addEventListener("click", () => applyLang("ru"));
langEnBtn.addEventListener("click", () => applyLang("en"));

// ── Header scroll ──
window.addEventListener("scroll", function () {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
}, { passive: true });

// ── Tabs ──
function switchTab(tab) {
  const isTrending = tab === "trending";
  tabTrending.classList.toggle("is-active", isTrending);
  tabFavorites.classList.toggle("is-active", !isTrending);
  tabTrending.setAttribute("aria-selected", isTrending);
  tabFavorites.setAttribute("aria-selected", !isTrending);
  panelTrending.hidden = !isTrending;
  panelFavorites.hidden = isTrending;
  if (!isTrending) renderFavorites();
}

tabTrending.addEventListener("click", () => switchTab("trending"));
tabFavorites.addEventListener("click", () => switchTab("favorites"));

// ── Skeleton ──
function renderSkeletons(container, count = 10) {
  container.innerHTML = Array.from({ length: count }, () => `
    <div class="skeleton" aria-hidden="true">
      <div class="skeleton__poster"></div>
      <div class="skeleton__body">
        <div class="skeleton__line"></div>
        <div class="skeleton__line skeleton__line--short"></div>
      </div>
    </div>
  `).join("");
}

// ── Movie Card ──
function createCard(movie) {
  const fav = isFavorite(movie.id);
  const poster = movie.poster_path
    ? `<img class="movie-card__poster" src="${IMG_BASE}${movie.poster_path}" alt="${movie.title}" loading="lazy" />`
    : `<div class="movie-card__no-poster" aria-hidden="true">🎬</div>`;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const favLabel = fav ? translate("remove_fav") : translate("add_fav");

  const card = document.createElement("article");
  card.className = "movie-card reveal";
  card.setAttribute("role", "article");
  card.innerHTML = `
    ${poster}
    <div class="movie-card__overlay" aria-hidden="true"></div>
    <button class="movie-card__fav ${fav ? "is-active" : ""}" data-id="${movie.id}" aria-label="${favLabel}" title="${favLabel}">
      ${fav ? "★" : "☆"}
    </button>
    <div class="movie-card__body">
      <h3 class="movie-card__title">${movie.title}</h3>
      <div class="movie-card__meta">
        <span class="movie-card__year">${year}</span>
        <span class="movie-card__rating" aria-label="Рейтинг ${rating}">★ ${rating}</span>
      </div>
    </div>
  `;

  card.addEventListener("click", function (e) {
    if (e.target.closest(".movie-card__fav")) return;
    window.location.href = `./movie.html?id=${movie.id}`;
  });

  card.querySelector(".movie-card__fav").addEventListener("click", function (e) {
    e.stopPropagation();
    const added = toggleFavorite(movie);
    this.classList.toggle("is-active", added);
    this.textContent = added ? "★" : "☆";
    const label = added ? translate("remove_fav") : translate("add_fav");
    this.setAttribute("aria-label", label);
    this.setAttribute("title", label);
    if (!panelFavorites.hidden) renderFavorites();
  });

  return card;
}

function renderMovies(container, movies, countEl) {
  container.innerHTML = "";
  if (!movies.length) {
    container.innerHTML = `<div class="state"><div class="state__icon">🎬</div><p class="state__text">${translate("no_results")}</p></div>`;
    if (countEl) countEl.textContent = "";
    return;
  }
  if (countEl) countEl.textContent = movies.length + " " + (getLang() === "ru" ? "фильмов" : "movies");
  movies.forEach(m => container.appendChild(createCard(m)));
  observeReveal(container);
}

// ── Trending + Infinite scroll ──
let trendingPage = 1;
let trendingTotalPages = 1;
let trendingLoading = false;
let sentinelObserver = null;

function removeSentinel() {
  const old = document.getElementById("scrollSentinel");
  if (old) old.remove();
  if (sentinelObserver) { sentinelObserver.disconnect(); sentinelObserver = null; }
}

function addSentinel() {
  removeSentinel();
  if (trendingPage >= trendingTotalPages) return;
  const sentinel = document.createElement("div");
  sentinel.id = "scrollSentinel";
  sentinel.style.cssText = "height:1px;grid-column:1/-1;";
  trendingGrid.appendChild(sentinel);
  sentinelObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !trendingLoading) loadNextPage();
  }, { rootMargin: "200px" });
  sentinelObserver.observe(sentinel);
}

async function loadTrending() {
  trendingPage = 1;
  trendingLoading = false;
  removeSentinel();
  renderSkeletons(trendingGrid);
  trendingCount.textContent = "";
  try {
    const data = await fetchTrendingPage(1, tmdbLang());
    trendingTotalPages = data.total_pages || 1;
    trendingGrid.innerHTML = "";
    appendMovies(trendingGrid, data.results || []);
    updateTrendingCount();
    addSentinel();
  } catch {
    trendingGrid.innerHTML = `<div class="state"><div class="state__icon">⚠️</div><p class="state__text">${translate("error")}</p></div>`;
  }
}

async function loadNextPage() {
  if (trendingLoading || trendingPage >= trendingTotalPages) return;
  trendingLoading = true;
  trendingPage++;
  removeSentinel();
  const skeletons = Array.from({ length: 4 }, () => {
    const s = document.createElement("div");
    s.className = "skeleton";
    s.innerHTML = `<div class="skeleton__poster"></div><div class="skeleton__body"><div class="skeleton__line"></div><div class="skeleton__line skeleton__line--short"></div></div>`;
    trendingGrid.appendChild(s);
    return s;
  });
  try {
    const data = await fetchTrendingPage(trendingPage, tmdbLang());
    skeletons.forEach(s => s.remove());
    appendMovies(trendingGrid, data.results || []);
    updateTrendingCount();
  } catch {
    skeletons.forEach(s => s.remove());
  }
  trendingLoading = false;
  addSentinel();
}

function appendMovies(container, movies) {
  movies.forEach(m => container.appendChild(createCard(m)));
  observeReveal(container);
}

function updateTrendingCount() {
  const count = trendingGrid.querySelectorAll(".movie-card").length;
  trendingCount.textContent = count + " " + (getLang() === "ru" ? "фильмов" : "movies");
}

// ── Search ──
let searchTimer = null;
let currentQuery = "";

searchInput.addEventListener("input", function () {
  clearTimeout(searchTimer);
  const q = this.value.trim();
  searchTimer = setTimeout(() => {
    if (q.length === 0) {
      currentQuery = "";
      switchTab("trending");
      loadTrending();
    } else if (q.length >= 2) {
      currentQuery = q;
      switchTab("trending");
      doSearch(q);
    }
  }, 400);
});

async function doSearch(query) {
  renderSkeletons(trendingGrid);
  trendingTitle.textContent = `«${query}»`;
  trendingCount.textContent = "";
  try {
    const data = await fetchSearch(query, tmdbLang());
    renderMovies(trendingGrid, data.results || [], trendingCount);
  } catch {
    trendingGrid.innerHTML = `<div class="state"><div class="state__icon">⚠️</div><p class="state__text">${translate("error")}</p></div>`;
  }
}

// ── Favorites ──
function renderFavorites() {
  const favs = getFavorites();
  favoritesCount.textContent = favs.length ? favs.length + " " + (getLang() === "ru" ? "фильмов" : "movies") : "";
  favoritesGrid.innerHTML = "";
  if (!favs.length) {
    favoritesGrid.innerHTML = `<div class="state"><div class="state__icon">☆</div><p class="state__text">${translate("no_favorites")}</p></div>`;
    return;
  }
  favs.forEach(m => favoritesGrid.appendChild(createCard(m)));
  observeReveal(favoritesGrid);
}

// ── Scroll reveal ──
function observeReveal(container) {
  const elements = [...container.querySelectorAll(".reveal")];
  // Double rAF ensures DOM is painted before IntersectionObserver fires
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    elements.forEach((el, i) => {
      el.style.transitionDelay = `${i * 35}ms`;
      observer.observe(el);
    });
  }));
}

// ── Init ──
initTheme();
applyLang(getLang());
loadTrending();
