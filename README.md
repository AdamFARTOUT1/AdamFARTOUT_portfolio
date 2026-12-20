# Adam Fartout

[Portfolio](https://adamfartout1.github.io/AdamFARTOUT_portfolio/) · English and French · Next.js

Use Node 22 and `npm ci`. Start development with `npm run dev`. Run `npm run lint` and `npm run build` for a root-hosted export, then `npm start` to preview with Python 3.

## Content

Edit projects, roles, links and skill groups in `app/data.js`. Keep both PDFs in `public` in sync. The local question classifier in `app/components/Assistant.jsx` ranks bilingual topics using TF-IDF and returns portfolio answers. It does not send visitor queries to a server. Contact forms prepare a draft for the visitor to send via mail or WhatsApp.

## GitHub Pages

Build with `NEXT_PUBLIC_BASE_PATH=/AdamFARTOUT_portfolio npm run build -- --webpack` and publish the contents of `out/`, including an empty `.nojekyll`, at the root of the `gh-pages` branch. The source stays on `main`.
