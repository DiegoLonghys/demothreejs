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
    │   └── manifest.js   # modelli GLB in public/models/environment/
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
    │   ├── controls.js   # OrbitControls e viste camera
    │   └── keyboard.js   # movimento, rotazione e camera chase
    ├── character/
    │   ├── character.js  # caricamento e posizionamento del personaggio
    │   └── animations.js # AnimationMixer + fallback procedurale
    ├── ui/
    │   ├── debug.js
    │   └── loading.js
    ├── world/
    │   ├── createWorld.js # compone la scena
    │   ├── environment.js # sky procedurale, fog e PMREM
    │   ├── lights.js     # HemisphereLight + DirectionalLight
    │   ├── terrain.js    # terreno innevato procedurale
    │   ├── lake.js       # lago con conca e superficie d'acqua
    │   ├── snow.js       # particelle di neve animate
    │   ├── ice.js        # lastre e frammenti di ghiaccio
    │   ├── props.js      # rocce e montagne low-poly
    │   └── importedProps.js # chalet, pini e neve importati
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

I GLB in `public/models/environment/` vengono caricati tramite il manifest.
L'AssetManager configura `DRACOLoader` perché questi modelli sono compressi con
Draco. Il pupazzo di neve è il personaggio controllabile: usa `AnimationMixer`
se il GLB contiene clip e un leggero movimento procedurale quando non ne contiene.
Usa `W`/`↑` per avanzare, `S`/`↓` per arretrare e `A`/`←`, `D`/`→` per girare;
un doppio tocco rapido su `W`/`↑` o `S`/`↓` attiva la corsa e un terzo tocco
rapido lo sprint; `Space` consente un doppio salto, più alto se corri o scatti.
Puoi saltare su rocce, cristalli e
arbusti entro l'altezza raggiungibile; alberi e oggetti troppo alti restano
ostacoli. La camera segue il personaggio; puoi
ruotarla manualmente e, quando riprendi a camminare, torna dietro con una
transizione morbida. Il pannello debug permette di disattivare movimento e
follow e di visualizzare gli hitbox. Il grande lago davanti allo chalet forma
una conca profonda con una riva ripida da cui puoi uscire saltando; l'acqua
rallenta il movimento. Il tile di neve è attraversabile.
Gli altri modelli principali hanno collisioni. La nebbia è leggera per mantenere visibili
personaggio e modelli lontani. Illuminazione, cielo e color grading hanno un
preset da tramonto con visibilità chiara.

`public/models/environment/` è una posizione adatta per tutti i modelli di
scenario, quindi non ho spostato i file. Il bosco con pini e abeti è a est e la
catena montuosa innevata a ovest; chalet, festoni luminosi, mappa e segnaletica
formano una piccola area sciistica; i festoni e le luci calde sono montati sui
fianchi dello chalet. Le collisioni sono visibili dal pannello debug. Ogni
albero ha una variazione d'altezza pseudo-casuale riproducibile.
I GLB di questo gruppo usano colori per vertice (`COLOR_0`), non immagini
texture separate. Se aggiungi texture esterne, mettile in
`public/textures/environment/`.

I GLB forniti non includono metadati di autore o licenza. Prima di redistribuire
il progetto, verifica i termini d'uso con la fonte da cui sono stati scaricati.

Il ciclo giorno/notte dura 10 minuti reali per 24 ore di gioco. Puoi cambiare
solo `clock.dayDurationMinutes` in `src/config.js`: ad esempio, `360` equivale a
6 ore reali per un'intera giornata. Il display in alto a sinistra mostra l'ora
di gioco; cielo, alone del sole, luci e stelle seguono il ciclo. Nel pannello
debug puoi fermare l'orologio o impostare un'ora specifica.

L'ambiente invernale è procedurale: Sky + PMREM per l'illuminazione, nebbia
esponenziale, terreno ondulato, props instanziati, ghiaccio trasmissivo e neve
animata. Il rendering usa color grading, bloom, vignette e SMAA; le riflessioni
in tempo reale sono omesse per contenere il costo GPU.

## Pacchetti

- `three` — libreria 3D
- `vite` — dev server e bundler (devDependency)

## Prossimi passi

Vedi `docs/ROADMAP.md` per il percorso di studio con checklist (cartella locale, ignorata da Git).
