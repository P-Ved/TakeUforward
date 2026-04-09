# Interactive Wall Calendar (React)

A frontend-only interactive wall calendar inspired by the challenge brief, built with React + Vite.

## Features

- Wall calendar inspired UI with a hero image and month grid.
- Start/end date range selection with clear visual states:
  - start day
  - end day
  - in-between days
- Integrated notes:
  - monthly notes
  - selected-range notes
- Notes are persisted in `localStorage`.
- Fully responsive:
  - desktop: split hero/calendar panels
  - mobile: stacked layout
- Extra polish:
  - themed month colors
  - animated month transitions
  - holiday markers
  - month quick-switch strip

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Add your uploaded images in this exact sequence and file names:

- `public/images/months/01-gulmarg.jpg` -> January (Gulmarg)
- `public/images/months/02-jaisalmer.jpg` -> February (Jaisalmer)
- `public/images/months/03-munnar.jpg` -> March (Munnar)
- `public/images/months/04-chandrashila.jpg` -> April (Chandrashila)
- `public/images/months/05-ladakh.jpg` -> May (Ladakh)
- `public/images/months/06-valley-of-flowers.jpg` -> June (Valley of Flowers)
- `public/images/months/07-coorg.jpg` -> July (Coorg)
- `public/images/months/08-udaipur.jpg` -> August (Udaipur)
- `public/images/months/09-spiti-valley.jpg` -> September (Spiti Valley)
- `public/images/months/10-sikkim.jpg` -> October (Sikkim)
- `public/images/months/11-goa.jpg` -> November (Goa)
- `public/images/months/12-auli.jpg` -> December (Auli)

3. Start development server:

```bash
npm run dev
```

4. Build production bundle:

```bash
npm run build
```

## Notes

- This implementation is intentionally frontend-only as requested.
- If an image is missing, a themed fallback panel is shown.
