# Three.js Course Base

Base minimale Vite + Three.js per il corso "Three.js per il 3D nei siti web".

## Comandi

```bash
npm install     # installa le dipendenze
npm run dev     # dev server con hot reload
npm run build   # build di produzione in dist/
npm run preview # anteprima della build
```

## Struttura

```
.
├── index.html            # entry HTML + canvas
├── docs/                 # appunti e roadmap (locale, ignorata da Git)
├── public/
│   └── models/           # asset glTF/GLB, texture, HDRI (serviti da /)
└── src/
    ├── main.js           # orchestrazione e bootstrap asincrono
    ├── style.css
    ├── assets/
    │   ├── assetManager.js # caricamento glTF + progress
    │   └── manifest.js   # manifest degli asset (vuoto finché non aggiungi modelli)
    ├── animation/
    │   └── meshAnimations.js # animazioni componibili aggiornate nel loop
    ├── core/
    │   ├── scene.js      # Scene
    │   ├── camera.js     # PerspectiveCamera
    │   ├── renderer.js   # WebGLRenderer + pixel ratio + ombre
    │   ├── loop.js       # Timer + sistemi di aggiornamento
    │   └── resize.js     # camera, renderer e composer opzionale
    ├── interaction/
    │   └── controls.js   # OrbitControls e viste camera
    ├── ui/
    │   ├── debug.js
    │   └── loading.js
    ├── world/
    │   └── createWorld.js # scena, luci, mesh demo e terreno
    └── objects/
        ├── lights.js     # AmbientLight + DirectionalLight
        ├── demoMesh.js   # mesh demo
        ├── demoMaterial.js # materiali selezionabili
        ├── torusMesh.js  # mesh TorusGeometry (oggetto iniziale)
        ├── primitiveMeshes.js # primitive disponibili nel menu debug
        └── ground.js     # piano che riceve le ombre
```

Il menu debug nell'angolo in alto a destra permette di alternare Box, Torus,
Sphere, Cone, Cylinder e Icosahedron. Le sezioni Materiale e Camera includono
selettori per Standard/Basic/Normal, controlli orbitabili e viste preimpostate.
Nella sezione Animazione puoi combinare Spin, Float, Pulse e Sway: Spin usa il
delta del timer, mentre le altre animazioni sono calcolate in base al tempo
trascorso.

Il caricatore GLTF e la schermata di caricamento sono pronti per i modelli
elencati in `src/assets/manifest.js`. Il manifest è vuoto finché non aggiungi un
asset; in quel caso la schermata mostra il progresso e gli errori di caricamento.
`AssetManager.loadManifest()` restituisce una mappa dei GLTF caricati; il loro
posizionamento e la loro integrazione nella scena vengono gestiti quando si
aggiunge il personaggio nella Fase 3.

## Pacchetti

- `three` — libreria 3D
- `vite` — dev server e bundler (devDependency)

## Prossimi passi

Vedi `docs/ROADMAP.md` per il percorso di studio con checklist (cartella locale, ignorata da Git).
