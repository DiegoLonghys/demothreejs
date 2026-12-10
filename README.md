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
    │   └── manifest.js   # manifest degli asset glTF
    ├── animation/
    │   └── meshAnimations.js # animazioni componibili aggiornate nel loop
    ├── core/
    │   ├── scene.js      # Scene
    │   ├── camera.js     # PerspectiveCamera
    │   ├── renderer.js   # WebGLRenderer + pixel ratio + ombre
    │   ├── loop.js       # Timer + sistemi di aggiornamento
    │   ├── resize.js     # camera, renderer e composer
    │   └── postprocessing.js # grading, bloom, vignette, SMAA
    ├── interaction/
    │   └── controls.js   # OrbitControls e viste camera
    ├── ui/
    │   ├── debug.js
    │   └── loading.js
    ├── world/
    │   ├── createWorld.js # compone la scena
    │   ├── snowman.js    # posiziona, scala e orienta il modello di esempio
    │   ├── environment.js # sky procedurale, fog e PMREM
    │   ├── lights.js     # HemisphereLight + DirectionalLight
    │   ├── terrain.js    # terreno innevato procedurale
    │   ├── snow.js       # particelle di neve animate
    │   ├── ice.js        # lastre e frammenti di ghiaccio
    │   └── props.js      # pini, rocce e montagne low-poly
    └── objects/
        ├── demoMesh.js   # mesh demo
        ├── demoMaterial.js # materiali selezionabili
        ├── torusMesh.js  # mesh TorusGeometry (oggetto iniziale)
        └── primitiveMeshes.js # primitive disponibili nel menu debug
```

Il menu debug nell'angolo in alto a destra permette di alternare Box, Torus,
Sphere, Cone, Cylinder e Icosahedron. Le sezioni Materiale e Camera includono
selettori per Standard/Basic/Normal, controlli orbitabili e viste preimpostate.
Nella sezione Animazione puoi combinare Spin, Float, Pulse e Sway: Spin usa il
delta del timer, mentre le altre animazioni sono calcolate in base al tempo
trascorso.

Il primo modello caricato è `apres-snowman.glb`. Il percorso didattico da
seguire per aggiungerne un altro è:

1. Verifica e registra la licenza e l'attribuzione del modello.
2. Metti il file in `public/models/`.
3. Aggiungi un elemento al manifest in `src/assets/manifest.js`. Il manager usa
   `GLTFLoader` e `DRACOLoader` perché i GLB inclusi usano la compressione Draco.
4. Recupera il GLTF restituito da `AssetManager.loadManifest()` in `src/main.js`
   e configura il suo `scene` prima di aggiungerlo al mondo. L'esempio del
   pupazzo di neve è in `src/world/snowman.js`.

Il caricatore mostra il progresso e segnala gli errori. La licenza del pupazzo
di neve non è inclusa nei metadati del GLB o nella cronologia del repository:
va verificata con la fonte originale prima di distribuire il modello.

L'ambiente invernale è procedurale: Sky + PMREM per l'illuminazione, nebbia
esponenziale, terreno ondulato, props instanziati, ghiaccio trasmissivo e neve
animata. Il rendering usa color grading, bloom, vignette e SMAA; le riflessioni
in tempo reale sono omesse per contenere il costo GPU.

## Pacchetti

- `three` — libreria 3D
- `vite` — dev server e bundler (devDependency)

## Prossimi passi

Vedi `docs/ROADMAP.md` per il percorso di studio con checklist (cartella locale, ignorata da Git).
