# Scena "Frozen" — Roadmap di costruzione

Obiettivo: una scena 3D in un luogo gelido, con un personaggio 3D (umano o gatto),
interattiva, performante e integrabile in un sito.

Come usarla:

- Una fase alla volta. Spunta i task man mano.
- Non passare alla fase successiva finché la scena non gira senza errori in console.
- Ogni fase indica **file da toccare** e **comandi** da eseguire.

---

## Fase 0 — Strumenti e fondamenta ✅

- [x] Installare un pannello di debug: `lil-gui`
- [x] Installare un misuratore FPS: `stats-js` (in alternativa `stats-gl`)
- [x] Creare `src/config.js` con costanti (colori, camera, path asset, qualità)
- [x] Creare `src/utils/dispose.js` (liberare geometrie/materiali/texture)
- [x] Aggiungere un pannello debug in `src/ui/debug.js`
- [x] Capire il loop: `setAnimationLoop`, `Timer`, `delta`

Comandi:

```bash
npm i lil-gui
npm i stats-js
```

File creati:

```
src/config.js
src/ui/debug.js
src/utils/dispose.js
```

### Cosa è stato creato e come è collegato

- **`src/config.js`** — un unico oggetto `CONFIG` con sfondo, camera, renderer,
  luci, materiali e `assets.basePath`. I moduli in `core/` e `objects/` leggono
  da qui: cambiare colore o FOV non richiede più toccare 5 file.
- **`src/utils/dispose.js`** — `disposeObject()`, `disposeMaterial()`,
  `disposeRenderer()`. Non serve ancora, ma lo userai quando rimuovi o sostituisci
  modelli (Fase 1 e Fase 5).
- **`src/ui/debug.js`** — crea il pannello `lil-gui` (animazioni componibili,
  intensità sole, ombre, wireframe, pixel ratio, colore sfondo, FOV) e il
  pannello FPS `stats-js`. Restituisce `{ stats, gui, params }`.
- **`src/main.js`** — orchestra bootstrap, mondo, controlli, UI e sistemi di
  animazione; il loop è in `src/core/loop.js`.

### Il loop, in breve (`src/core/loop.js`)

```js
function tick(timestamp) {
  timer.update(timestamp);
  const delta = timer.getDelta();
  elapsed += delta;
  for (const system of systems) system.update(delta, elapsed);

  stats.begin();
  renderer.render(scene, camera);
  stats.end();
}

renderer.setAnimationLoop(tick);
```

- `setAnimationLoop` chiama `tick` a ogni frame e passa il `timestamp`.
- `timer.update(timestamp)` va chiamato **una volta per frame**, prima di leggere il tempo.
- `getDelta()` = secondi dall'ultimo frame: usalo per muovere le cose a velocità
  costante, indipendente dagli FPS.
- `elapsed` accumula i delta: comodo per animazioni cicliche.
- `Timer.connect(document)` evita salti enormi quando torni sulla tab.

---

## Fase 1 — Architettura scalabile

Da 5 file piccoli a un sistema di moduli. `main.js` diventa solo l'orchestratore.

- [x] Estrarre `loop.js` con `update(delta)` e lista di sistemi
- [x] Estrarre `resize.js` (camera + renderer; composer opzionale quando verrà aggiunto)
- [x] Creare un `AssetManager` / `manifest.js` per i caricamenti GLTF
- [x] Gestire il caricamento asincrono con schermata e progress
- [x] Separare `scene` / `world` / `interaction` / `ui`
- [x] Creare il modulo `character` quando sarà disponibile un modello (Fase 3)
- [x] Verificare che il resize aggiorni aspect e dimensioni senza deformare la scena

Nota: il modulo character e il manifest sono stati completati nella Fase 3,
dopo aver aggiunto i GLB in `public/models/environment/`.

Struttura target:

```
src/
├── main.js
├── config.js
├── core/
│   ├── scene.js
│   ├── camera.js
│   ├── renderer.js
│   ├── loop.js
│   ├── resize.js
│   └── postprocessing.js
├── world/
│   ├── createWorld.js
│   ├── environment.js   # sky, fog, HDRI
│   ├── lights.js
│   ├── terrain.js       # neve/ghiaccio
│   ├── snow.js          # particelle
│   ├── ice.js
│   └── props.js         # rocce, pini, montagne
├── character/
│   ├── loader.js
│   ├── character.js
│   └── animations.js
├── interaction/
│   ├── controls.js
│   ├── pointer.js       # raycasting
│   └── keyboard.js
├── assets/
│   ├── assetManager.js
│   └── manifest.js
├── ui/
│   ├── loading.js
│   └── debug.js
└── utils/
    └── dispose.js
```

---

## Fase 2 — Ambiente gelido

Qui nasce il "look" della scena.

- [x] Palette invernale e direzione artistica (blu/ciano, cielo scuro, luce radente)
- [x] Sky procedurale con addon `Sky` e illuminazione `PMREMGenerator`
- [x] Nebbia `FogExp2` per profondità e atmosfera
- [x] Luci `HemisphereLight` + `DirectionalLight` (sole basso) + ombre
- [x] Terreno innevato con `PlaneGeometry` deformata proceduralmente
- [x] Materiale neve `MeshPhysicalMaterial` con roughness e variazioni vertex-color
- [x] Ghiaccio `MeshPhysicalMaterial` con transmission, thickness e envMap
- [x] Props procedurali: montagne, rocce e pini low-poly/instanziati
- [x] Neve che cade con `Points` e vento
- [x] Postprocessing: `EffectComposer`, bloom, vignette, color grading e SMAA
- [ ] Riflessione real-time opzionale (`Reflector` o SSR; rinviata per costo GPU)

Comandi:

```bash
npm run dev
```

Nessun pacchetto extra: gli addon sono dentro `three/addons/*`.

File:

```
src/world/environment.js
src/world/lights.js
src/world/terrain.js
src/world/snow.js
src/world/ice.js
src/world/props.js
src/core/postprocessing.js
```

Nota: non sono necessari modelli o pacchetti aggiuntivi. L'ambiente usa forme
procedurali e la riflessione dell'ice tramite PMREM; il riflesso real-time resta
facoltativo e rinviato.

---

## Fase 3 — Personaggio 3D (pupazzo di neve come fallback)

- [x] Scegliere il modello: pupazzo di neve fornito dall'utente, come fallback
- [ ] Verificare la licenza dei GLB forniti (i file non hanno metadati di fonte/licenza)
  - Umano: Ready Player Me, Mixamo
  - Gatto/animale: Quaternius, Poly Pizza, Sketchfab
  - Custom: Blender + export glTF
- [x] Mettere i file ambiente in `public/models/environment/`
- [x] Caricare con `GLTFLoader` + `DRACOLoader` (i GLB usano Draco)
- [x] Posizionare e scalare personaggio e modelli ambiente; abilitare le ombre
- [x] Usare `AnimationMixer` quando ci sono clip; fallback procedurale per il pupazzo statico
- [x] Movimento con W/S e frecce verticali, rotazione con A/D e frecce laterali, corsa con doppio tocco, sprint con triplo tocco, doppio salto potenziato e camera chase configurabile
- [x] Collisioni per personaggio, casa, alberi, rocce, cristalli, arbusti e tile di neve; gli oggetti entro la portata del doppio salto sono scalabili
- [x] Lago con conca ribassata e salto per uscire
- [x] Ciclo giorno/notte regolabile da un unico parametro di durata, con orologio visibile
- [ ] (Opzionale) fisica con Rapier o cannon-es

Comandi:

```bash
# esempio di installazione (solo se userai la fisica)
npm i @dimforge/rapier3d-compat
```

File:

```
src/character/character.js
src/character/animations.js
src/interaction/keyboard.js
src/world/importedProps.js
src/utils/modelPlacement.js
```

---

## Fase 4 — Interazione e pannello comandi

- [ ] `OrbitControls` per esplorare la scena
- [ ] Raycasting: hover e click sugli oggetti
- [ ] Camera scroll-driven (reveal della scena)
- [ ] Pannello `lil-gui` con i comandi live:
  - [ ] intensità neve e vento
  - [ ] densità nebbia
  - [ ] intensità sole / ora del giorno
  - [ ] qualità postprocessing
  - [ ] preset: `day` / `night` / `storm`
- [ ] Scorciatoie da tastiera per il debug (es. `H` nasconde UI)

File:

```
src/core/controls.js
src/interaction/pointer.js
src/ui/debug.js
src/config.js
```

---

## Fase 5 — Performance e compatibilità

- [ ] Cap `devicePixelRatio` a 2 (già presente) e qualità adattiva
- [ ] `InstancedMesh` per neve, alberi, rocce
- [ ] LOD e frustum culling
- [ ] Texture compresse (KTX2) e mesh compresse (Draco/meshopt)
- [ ] `dispose()` di geometrie, materiali, texture, renderer
- [ ] Pausa del loop fuori viewport (`IntersectionObserver`)
- [ ] Test su mobile (touch, resize, batteria, GPU deboli)
- [ ] Fallback non-WebGL (immagine/video statico)
- [ ] Rispetto di `prefers-reduced-motion`

---

## Fase 6 — Integrazione e deploy

- [ ] Loading screen con progress reale
- [ ] Overlay HTML accessibile sopra il canvas
- [ ] Integrazione in una pagina/sito esistente
- [ ] Build e controllo peso bundle
- [ ] Deploy (Netlify, Vercel, GitHub Pages)
- [ ] (Dopo) versione React Three Fiber se il sito usa React

---

## Fase 7 — Extra (facoltativi)

- [ ] Orme nella neve / deformazione del terreno
- [ ] Ciclo giorno/notte con ombre dinamiche
- [ ] Audio ambientale (vento)
- [ ] Personaggio che reagisce al mouse
- [ ] Effetti atmosferici avanzati (SSR, god rays, depth of field)
- [ ] Scena multi-camera (cinematografica vs esplorazione)

---

## Pacchetti consigliati

| Pacchetto | Uso | Quando |
| --- | --- | --- |
| `three` | motore 3D | già installato |
| `lil-gui` | pannello comandi/debug | Fase 0 |
| `stats-js` | FPS/performance | Fase 0 (installato) |
| `@dimforge/rapier3d-compat` | fisica | Fase 3 (opzionale) |
| `cannon-es` | fisica alternativa | Fase 3 (opzionale) |
| `postprocessing` (pmndrs) | effetti avanzati | Fase 2 (solo se serve) |
| `@react-three/fiber` | integrazione React | Fase 6 (opzionale) |

## Comandi ricorrenti

```bash
npm run dev      # sviluppo con hot reload
npm run build    # build di produzione
npm run preview  # anteprima build
```

## Metriche per considerare una fase "fatta"

- Nessun errore/warning in console
- 60 fps su desktop, almeno 30 su mobile di riferimento
- Nessuna memoria che cresce nel tempo (dispose corretto)
- La scena regge il resize e il cambio di qualità
