// ==========================================================================
// FilmGovernment — i18n.js  (RU / EN strings)
// ==========================================================================

export const LANG_KEY = "filmgovernment-lang";

export const t = {
  ru: {
    search_placeholder: "Поиск фильма...",
    trending:           "В тренде на этой неделе",
    favorites:          "Избранное",
    no_favorites:       "Пока ничего нет. Добавь фильм в избранное.",
    no_results:         "Ничего не найдено. Попробуй другой запрос.",
    loading:            "Загрузка...",
    error:              "Не удалось загрузить данные. Проверь подключение.",
    add_fav:            "Добавить в избранное",
    remove_fav:         "Убрать из избранного",
    open:               "Подробнее",
    back:               "← Назад",
    trailer:            "Смотреть трейлер",
    no_trailer:         "Трейлер недоступен",
    release:            "Год выхода",
    rating:             "Рейтинг",
    overview:           "Описание",
    genre:              "Жанры",
    runtime:            "Длительность",
    min:                "мин",
    tab_trending:       "В тренде",
    tab_favorites:      "Избранное",
    tmdb_notice:        "Данные предоставлены TMDB",
  },
  en: {
    search_placeholder: "Search for a movie...",
    trending:           "Trending this week",
    favorites:          "Favorites",
    no_favorites:       "Nothing here yet. Add a movie to favorites.",
    no_results:         "Nothing found. Try a different query.",
    loading:            "Loading...",
    error:              "Failed to load data. Check your connection.",
    add_fav:            "Add to favorites",
    remove_fav:         "Remove from favorites",
    open:               "Details",
    back:               "← Back",
    trailer:            "Watch trailer",
    no_trailer:         "Trailer unavailable",
    release:            "Release year",
    rating:             "Rating",
    overview:           "Overview",
    genre:              "Genres",
    runtime:            "Runtime",
    min:                "min",
    tab_trending:       "Trending",
    tab_favorites:      "Favorites",
    tmdb_notice:        "Data provided by TMDB",
  },
};

export function getLang() {
  return localStorage.getItem(LANG_KEY) || "ru";
}

export function setLang(lang) {
  try { localStorage.setItem(LANG_KEY, lang); } catch { /* silent */ }
}

export function translate(key) {
  const lang = getLang();
  return t[lang][key] || t["ru"][key] || key;
}

export function tmdbLang() {
  return getLang() === "ru" ? "ru-RU" : "en-US";
}
