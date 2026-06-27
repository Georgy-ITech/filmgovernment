// ==========================================================================
// FilmGovernment — movie.js  (movie.html)
// ==========================================================================

import { fetchMovie, fetchMovieVideos, IMG_BASE, IMG_ORIG } from "./api.js";
import { isFavorite, toggleFavorite } from "./storage.js";
import { getLang, setLang, tmdbLang, translate } from "./i18n.js";

// ── DOM ──
const themeToggle = document.getElementById("themeToggle");
const langRuBtn   = document.getElementById("langRu");
const langEnBtn   = document.getElementById("langEn");
const detail      = document.getElementById("movieDetail");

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
  document.getElementById("footerCopy").textContent = translate("tmdb_notice") + " · Портфолио-проект";
  loadMovie();
}

langRuBtn.addEventListener("click", () => applyLang("ru"));
langEnBtn.addEventListener("click", () => applyLang("en"));

// ── Movie ID from URL ──
function getMovieId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// ── Render ──
async function loadMovie() {
  const id = getMovieId();
  if (!id) {
    detail.innerHTML = `<div class="container" style="padding:120px 0;text-align:center;color:var(--color-text-muted)">Фильм не найден. <a href="./index.html" style="color:var(--color-accent)">На главную</a></div>`;
    return;
  }

  detail.innerHTML = `<div class="container" style="padding:120px 0;text-align:center;color:var(--color-text-muted)">${translate("loading")}</div>`;

  try {
    const [movie, videosData] = await Promise.all([
      fetchMovie(id, tmdbLang()),
      fetchMovieVideos(id),
    ]);
    movie.videos = videosData;
    document.title = `${movie.title} — FilmGovernment`;
    renderMovie(movie);
  } catch {
    detail.innerHTML = `<div class="container" style="padding:120px 0;text-align:center;color:var(--color-text-muted)">${translate("error")} <a href="./index.html" style="color:var(--color-accent)">← На главную</a></div>`;
  }
}

function renderMovie(movie) {
  const year    = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating  = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const runtime = movie.runtime ? `${movie.runtime} ${translate("min")}` : "—";
  const genres  = (movie.genres || []).map(g => `<span class="genre-tag">${g.name}</span>`).join("");
  const poster  = movie.poster_path ? `<img src="${IMG_BASE}${movie.poster_path}" alt="${movie.title}" />` : "";
  const backdrop = movie.backdrop_path ? `${IMG_ORIG}${movie.backdrop_path}` : "";
  const fav     = isFavorite(movie.id);
  const favLabel = fav ? translate("remove_fav") : translate("add_fav");

  // Find YouTube trailer
  const videos   = movie.videos && movie.videos.results ? movie.videos.results : [];
  const trailer  = videos.find(v => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"));
  const trailerEl = trailer
    ? `<div class="trailer-frame"><iframe src="https://www.youtube.com/embed/${trailer.key}" allowfullscreen loading="lazy" title="Трейлер ${movie.title}"></iframe></div>`
    : `<div class="trailer-unavail">🎬 ${translate("no_trailer")}</div>`;

  detail.innerHTML = `
    <section class="detail-hero" aria-labelledby="movieTitle">
      ${backdrop ? `<div class="detail-hero__backdrop" style="background-image:url('${backdrop}')" aria-hidden="true"></div>` : ""}
      <div class="detail-hero__overlay" aria-hidden="true"></div>
      <div class="detail-hero__content">
        <div class="container">
          <a href="./index.html" class="detail-hero__back" aria-label="${translate("back")}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
            ${translate("back")}
          </a>
          <div class="detail-hero__inner">
            ${poster ? `<div class="detail-hero__poster">${poster}</div>` : ""}
            <div class="detail-hero__info">
              <h1 class="detail-hero__title" id="movieTitle">${movie.title}</h1>
              <div class="detail-meta">
                <div class="detail-meta__item">
                  <strong class="detail-meta__rating">★ ${rating}</strong>
                </div>
                <div class="detail-meta__item">
                  <span>${translate("release")}:</span>
                  <strong>${year}</strong>
                </div>
                <div class="detail-meta__item">
                  <span>${translate("runtime")}:</span>
                  <strong>${runtime}</strong>
                </div>
              </div>
              ${genres ? `<div class="detail-genres">${genres}</div>` : ""}
              <div class="detail-actions">
                <button class="btn btn--ghost" id="favBtn" data-id="${movie.id}" aria-label="${favLabel}">
                  ${fav ? "★" : "☆"} ${fav ? translate("remove_fav") : translate("add_fav")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="detail-body">
      <div class="container">
        ${movie.overview ? `
        <div class="detail-overview reveal">
          <h2>${translate("overview")}</h2>
          <p>${movie.overview}</p>
        </div>` : ""}
        <div class="trailer-wrap reveal">
          <h2>${translate("trailer")}</h2>
          ${trailerEl}
        </div>
      </div>
    </section>
  `;

  // Fav button logic
  const favBtn = document.getElementById("favBtn");
  if (favBtn) {
    favBtn.addEventListener("click", function () {
      const added = toggleFavorite({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
      });
      this.innerHTML = `${added ? "★" : "☆"} ${added ? translate("remove_fav") : translate("add_fav")}`;
      const label = added ? translate("remove_fav") : translate("add_fav");
      this.setAttribute("aria-label", label);
    });
  }

  // Scroll reveal
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  detail.querySelectorAll(".reveal").forEach(el => observer.observe(el));
}

// ── Init ──
initTheme();
applyLang(getLang());
