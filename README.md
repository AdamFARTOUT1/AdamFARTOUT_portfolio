# Adam Fartout

[Portfolio](https://adamfartout1.github.io/AdamFARTOUT_portfolio/) · English and French · Next.js

Use Node 22 and `npm ci`. Start development with `npm run dev`. Run `npm run lint` and `npm run build` for a root-hosted export, then `npm start` to preview with Python 3.

## Content

Edit projects, roles, links and skill groups in `app/data.js`. Both languages download the latest French TDIA CV from `public/resume.pdf` via the shared `cvDownload` link. The local question classifier in `app/components/Assistant.jsx` ranks bilingual topics using TF-IDF and returns portfolio answers. It does not send visitor queries to a server. Contact forms prepare a draft for the visitor to send via mail or WhatsApp.

## GitHub Pages

Build with `NEXT_PUBLIC_BASE_PATH=/AdamFARTOUT_portfolio npm run build -- --webpack` and publish the contents of `out/`, including an empty `.nojekyll`, at the root of the `gh-pages` branch. The source stays on `main`.

## Atlas Ride

Scroll through the film into Atlas Ride. The video plays continuously during the zoom. The nine stops can also be reached with the route dots and arrows. Recruiter mode opens the long-form portfolio. The video can be paused and respects reduced motion.

Scroll from a chase camera into first person. Alternate left and right stops along the coast, steer with A/D, and press E or use the stop action to explore. Drag sideways to look around. Gyro is optional on supported phones using a secure context. Escape closes the current panel. The trophy button shows progress and hints. Sound is opt-in. Achievements are stored locally in the browser under `atlas`. If WebGL is unavailable, the destination menu still opens the same content.

In the arena, serve or jump with Space and move with left and right. On a touchscreen, tap a position or use the controls below the court. The first player to three points wins.

Road geometry and camera movement live in `app/game/road.js`. The shared skill tree uses the stack entries in `app/data.js`. Run `npm run lint` before publishing changes.
