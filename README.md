# Lakeside 3D – base per siti hospitality sul Garda

Base riutilizzabile per siti 3D interattivi di hotel, ristoranti e appartamenti
(nord Lago di Garda), più una demo completa: **Pelèr Lake Suites**, hotel
immaginario a Torbole.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # build di produzione in dist/
npm run preview    # serve la build
npm run glb -- in.glb public/models/out.glb   # comprime un modello 3D
```

Parametri utili in URL: `?quality=high|low|static` forza il livello grafico
(e blocca il declassamento automatico, utile per test e screenshot).

## Demo incluse

| URL | Demo | Idea |
| --- | --- | --- |
| `/` | **Pelèr Lake Suites** (Torbole) | lo scroll è la giornata sul lago |
| `/piscina/` | **Ondina** (Riva del Garda) | entri nella hall, attraversi l'arco e ti tuffi: l'acqua della piscina si apre a destra e a sinistra |

Ogni demo è una pagina HTML separata (input multipli in `vite.config.ts`) con il
suo entry in `src/sites/<nome>/main.tsx`; `src/core` è condiviso.

### Ondina: come funziona l'acqua che si apre

L'acqua è un unico piano denso (vertici addensati vicino alla linea centrale).
Nel vertex shader ogni vertice viene spinto lontano dal centro e, vicino al
centro, abbassato fino al fondo vasca: la superficie si piega in due pareti
d'acqua curve con la cresta di schiuma. Normali calcolate con le derivate
nello shader, spruzzi con un `Points` additivo, caustiche sul fondo piastrellato.
Tutto procedurale: la scena pesa ~8 KB gzip oltre a three.js. Su `low` il piano
ha meno segmenti e gli spruzzi sono meno; su `static`/reduced-motion si vede un
poster SVG con la stessa inquadratura.

## L'idea della demo

Lo scroll è la giornata sul lago: **alba → mezzogiorno → tramonto → notte**.
Cielo, acqua, luci, nebbia e colore delle montagne cambiano con lo scroll; la
camera vola dal lungolago di Torbole all'hotel, al ristorante sull'acqua, tra le
vele, fino alla vista notturna con le luci del paese. Il paesaggio è tutto
procedurale (nessun modello da scaricare): la scena 3D pesa ~6 KB gzip oltre a
three.js.

## Struttura

```
src/
  core/                 ← riutilizzabile per ogni cliente
    quality.ts          rilevamento dispositivo: high / low / static
    motion.tsx          preferenze animazioni (OS reduced-motion + toggle in pagina)
    scroll.ts           Lenis + GSAP ScrollTrigger in un solo loop, progress 0→1
    Stage.tsx           poster SVG subito, WebGL solo dopo interazione/idle
    StageCanvas.tsx     Canvas R3F + PerformanceMonitor (DPR adattivo, fallback)
    useReveal.ts        animazioni testo/elementi in ingresso
    useCompressedGLTF.ts  loader GLB meshopt/Draco con decoder self-hosted
  sites/peler/          ← il sito del cliente
    content.ts          tutti i testi (nuovo cliente = nuovo file)
    timeOfDay.ts        palette per ora del giorno (condivisa da 3D e poster)
    Poster.tsx          fallback SVG con gli stessi colori
    PelerSite.tsx       pagina
    scene/              scena 3D (terreno, acqua shader, cielo, hotel, barche, paese)
  styles/               base.css (riutilizzabile) + site.css (cliente)
```

## Prestazioni e usabilità

- **Prima vista senza WebGL**: HTML + poster SVG; three.js è in un chunk separato
  caricato alla prima interazione (o dopo 6 s). Lighthouse in locale:
  desktop 100/100/100/100, mobile 94/100/100/100.
- **Tre livelli grafici**: `high` (desktop), `low` (mobile: meno geometria,
  DPR ≤ 1.5, niente antialias), `static` (no WebGL, Save-Data, ≤2 GB RAM).
  Se gli FPS reali calano si abbassa prima la risoluzione, poi il livello.
- **Accessibilità**: rispetta `prefers-reduced-motion`, toggle "Animazioni"
  persistente, skip link, focus visibile, contrasti AA, form con etichette e
  messaggi `aria-live`.
- **Mobile first**: bottone "Prenota ora" fisso, pannelli sotto la scena,
  FOV più ampio in verticale.
- **Privacy**: font e decoder Draco self-hosted, nessuna CDN esterna.

## Pipeline modelli 3D (Blender → web)

1. Esporta da Blender in `.glb` (applica modificatori, scala 1 = 1 m).
2. `npm run glb -- sorgente.glb public/models/nome.glb`
   (meshopt + texture WebP ≤ 2048 px, dedup, weld, prune).
3. Nel codice: `const { scene } = useCompressedGLTF('/models/nome.glb')`.

## Nuovo cliente

1. Copia `src/sites/peler` → `src/sites/<cliente>`.
2. Riscrivi `content.ts`, adatta palette in `timeOfDay.ts` e le tappe della
   camera in `scene/CameraRig.tsx`.
3. Sostituisci `Hotel.tsx` con il modello reale (GLB) della struttura.
