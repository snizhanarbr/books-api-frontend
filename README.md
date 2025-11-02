# Books API Frontend

React app for working with the Books API: list, details, add/edit/delete, search, pagination. Responsive (MUI).

## Features
- Book list (table/cards, search by title/author).
- Book details + back/edit buttons.
- Add form (with author selection/creation).
- Loading, errors, snackbar.
- Responsive (mobile/desktop).

## Tech stack
- React + Vite, MUI, React Router.
- Axios for API.

## Quick Start
- Install: `npm install`
- Run: `npm run dev` (port 5173)
- Backend should be on 8080 (proxy in vite.config.js).

Usage:
- / — list of books.
- /books/{isbn} — details.
- /add — add a book.
- /edit/{isbn} — edit.

