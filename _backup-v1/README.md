# Lumen portfolio

One-page 3D portfolio built with React, Vite and Three.js.

## Run it

Needs Node.js 22.13 or newer.

```bash
npm install
npm run dev      # open the address it prints, usually http://localhost:5173
npm run build    # finished site goes to dist/
npm run preview  # check the finished build
```

To go live, upload the contents of `dist/` to the root of any static host.

## Change the content

Edit `src/data/site.js`: name, texts, projects, email and social links.
The page title and description are in `index.html`.

For your own project pictures, put them in `public/projects/` and set
`image: '/projects/file.jpg'` on the project. About 1024 x 640 px works well.

## Folders

```
src/
  data/site.js          all text, projects and links
  components/           Header, Hero, About, Work, ProjectSection, Contact, Footer, SceneCanvas
  hooks/                scroll position and active menu item
  styles/               one CSS file per part; colours are at the top of global.css
  three/createScene.js  camera, particles, project pictures, animation loop
  three/shaders.js      GLSL: light rays, jellyfish, tunnel, light column
  three/letters.js      the glowing name
  three/projectArt.js   built-in sample drawings
  three/projectTexture.js  loads your project pictures
```
