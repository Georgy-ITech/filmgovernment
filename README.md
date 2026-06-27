# FilmGovernment

Movie search app built with vanilla JS and the TMDB API. Search films, browse weekly trends, watch trailers, and save favourites — all in one dark-themed interface.

## Live Demo

[filmgovernment on GitHub Pages](https://georgy-itech.github.io/filmgovernment/)

## Preview

![FilmGovernment preview](./assets/og/og-image.svg)

## Features

- Weekly trending movies with infinite scroll (auto-loads next page on scroll)
- Live search with 400ms debounce
- Movie detail page with backdrop image, genres, runtime, rating
- YouTube trailer embed on detail page
- Favourites — saved to localStorage, persist on refresh
- RU / EN language toggle — UI and API data switch language
- Dark / light theme toggle — persisted in localStorage
- Responsive layout from 375px up
- Skeleton loading states for all async content

## Tech Stack

- HTML5 (semantic, multi-page)
- CSS (custom properties, dark/light theme, glassmorphism)
- Vanilla JavaScript ES Modules (no libraries)
- TMDB API (fetch + async/await)

## Project Structure

```
filmgovernment/
  index.html        — main page (trending + search + favourites)
  movie.html        — detail page (poster, overview, trailer)
  src/
    css/
      styles.css
    js/
      api.js        — TMDB fetch functions
      app.js        — main page logic + infinite scroll
      movie.js      — detail page logic
      storage.js    — favourites localStorage
      i18n.js       — RU/EN translations
  assets/
    icons/favicon.svg
    og/og-image.svg
```

## API Key

Requires a free TMDB API Read Access Token. Replace `YOUR_TMDB_READ_ACCESS_TOKEN_HERE` in `src/js/api.js`.

## What I Practiced

- `fetch` + `async/await` with a real public API
- ES Modules (`import`/`export`) across multiple files
- Multi-page navigation via URL query params (`?id=123`)
- `IntersectionObserver` for both scroll-reveal and infinite scroll
- `localStorage` for theme, language, and favourites persistence
- Debounced search input
- Skeleton loading screens
- i18n (RU/EN) without any library

## Future Improvements

- Add genres filter on main page
- Add "Similar movies" section on detail page
- Add person (actor/director) pages
