# Interactive Wall Calendar

A frontend-only interactive calendar component inspired by a physical wall calendar, built for the Frontend Engineering Challenge.

## Overview

This project recreates a wall calendar experience with:
- a hero image section (top 40%)
- a calendar + notes workspace (bottom 60%)
- range selection and integrated notes
- responsive behavior for desktop and mobile

## Implemented Features

- Wall calendar aesthetic with a prominent hero image and clean calendar grid.
- Day range selector:
  - first click sets `Start`
  - second click sets `End`
  - days in between are highlighted
  - hover preview while choosing end date
- Integrated notes section with 3 modes:
  - `Month` notes
  - `Range` notes
  - `Day` notes
- `Now` button (next to `Reset Range`) to jump to the current date/month.
- `Reset Range` button to clear current range selection instantly.
- Wall-calendar style month transition animation (flip effect on month change).
- Fully responsive layout:
  - desktop: split panels in one frame
  - mobile/tablet: stacked layout with touch-friendly controls

## Notes Storage Behavior

- Entries are saved **temporarily** in an in-memory array.
- Data is available while the app is running in the current session.
- Refreshing or reopening the page clears saved entries.
- No backend, database, or API is used.

## Tech Stack

- React 18
- Vite 5
- Plain CSS (custom responsive styles and animations)

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build production bundle:

```bash
npm run build
```

4. Preview production build locally:

```bash
npm run preview
```

## Project Structure

- `src/App.jsx` -> component logic, state, range selection, temporary entry handling
- `src/App.css` -> styling, responsive rules, animations
- `public/images/hero-climb.jpg` -> hero image used in the wall-calendar header

## Submission Notes

This project is intentionally frontend-only, aligned with the challenge scope.  
For submission, include:
- repository link
- short video demo (range selection, notes, desktop/mobile responsiveness)
- optional live deployment link
