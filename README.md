# Purna portfolio

Interactive 3D portfolio: React, TypeScript, Tailwind CSS and Three.js (`@react-three/fiber` with custom shaders).

## Run it

Needs Node.js 22.13 or newer.

```bash
npm install
npm run dev      # open the address it prints, usually http://localhost:5173
npm run build    # type check, then the finished site goes to dist/
npm run preview  # check the finished build
```

To go live, upload the contents of `dist/` to the root of any static host. `/about`, `/work` and
`/contact` each get their own `index.html`, so direct links work without server settings.

## Change the content

Edit `src/content/site.ts`: name, about cards, projects, contact text and links.
The page description is in `index.html`.

- **Project picture:** put it in `public/projects/` and set `image: '/projects/file.jpg'` (about 1024 x 640).
- **Project video:** same folder, `video: '/projects/file.mp4'`. It plays muted while the card is in focus.
- **Project link:** `link: 'https://...'` adds a "Visit project" button ("View code" for GitHub).
- **About card details:** `details: [...]` on a card adds "View details" and opens a panel.
- **New contact icon:** add a 24 x 24 path in `src/three/textures/icons.ts`, then use its name.

## Controls

Scroll, swipe or use the arrow keys to travel; the menu flies straight to a page. Click a project to zoom in.
The quality button is remembered. Until it is used, the site lowers quality by itself on slow devices.
With "reduce motion" on in the system settings, pages fade instead of flying and particles stand still.

## Folders

```
src/
  content/site.ts        all text, media and links
  lib/journey.ts         routes, scrolling, transitions
  lib/hotspots.ts        keeps real links and buttons on top of the 3D cards
  lib/store.ts           page, open project, quality
  ui/                    menu, home overlay, project panel, quality button, plain-text fallback
  three/Experience.tsx   the canvas; add or remove scene parts here
  three/Driver.tsx       camera and per-frame values
  three/Backdrop.tsx     background and glowing wordmark
  three/Particles.tsx    the particle system
  three/AboutCards.tsx   card ring          three/figure.ts   shape of the particle figure
  three/WorkTunnel.tsx   project cards      three/layout.ts   their positions
  three/ContactPanels.tsx
  three/Pipeline.tsx     glass blur, bloom, final image
  three/shaders/         GLSL               three/textures/   canvas-drawn text, icons, artwork
```

Colours: `src/index.css` for the interface, `three/shaders/backdrop.ts` and `particles.ts` for the scene.

`_backup-v1/` is the earlier JavaScript version. Delete it when you no longer need it.
