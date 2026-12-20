# ÉLVAR — Luxury Watch Website

A bilingual (English/Arabic) luxury watch landing page with:
- Procedural interactive 3D watch built with Three.js (drag/move pointer to change angle)
- GSAP scroll reveals and parallax
- Responsive layout
- English / Arabic language switch
- Product collection, brand story, craftsmanship and newsletter demo form

## Run locally

### Option A: VS Code
1. Extract the ZIP.
2. Open the `elvar-watch-website` folder in VS Code.
3. Install the **Live Server** extension if you don't already have it.
4. Right-click `index.html` → **Open with Live Server**.

### Option B: Python
From this folder, run:
```bash
python -m http.server 5500
```
Then open `http://localhost:5500`.

## Notes
- Internet is required for Three.js, GSAP, Google Fonts and the remote Unsplash photos.
- The watch is a procedural 3D concept model made from Three.js geometry. It is not a manufacturer CAD model.
- The newsletter form is a front-end demo and does not store or send email addresses.
- Replace the sample product photos, descriptions and prices with licensed assets and real product information before publishing for a client.
- This is a front-end concept website, not a production e-commerce checkout.
