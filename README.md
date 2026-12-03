<div align="center">

# 🌸 Flower Garden — Mixed Blossoms

**A procedural WebGL2 point-cloud & strand-hair botanical garden rendered in pure vanilla ES modules.**

[![WebGL2](https://img.shields.io/badge/WebGL2-GLSL%20Shaders-6c5ce7?style=for-the-badge&logo=webgl&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext)
[![ES Modules](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-00b894?style=for-the-badge)](#quick-start)

<br>

<img src="assets/preview.png" alt="Flower Garden WebGL2 rendered output showing blue tulip, golden sunflower, purple orchid, wilted crimson rose, bud, leaves, and luminous connecting lines" width="100%">

*Live WebGL2 output captured at `1280×720` in headless Chromium (`index.html`).*

</div>

---

## ✨ Highlights

- **Parametric Petal Surfaces** — Each petal is integrated along curvature profiles (`phi0`, `a1`, `a2`), width envelopes, twist, bend, edge ruffling, and organic nectar-spot shading in [`src/scene.js`](src/scene.js).
- **Point-Cloud + Strand-Hair Geometry** — Combines dense surface point clouds, fine edge hairs along petal rims, 6-part stamens with anthers, quadratic Bézier stems, ribbed buds, and foliage leaves.
- **GLSL Flow-Field Wind** — Multi-octave trigonometric flow fields in the vertex shader (`src/renderer.js`) gently sway blossoms, stems, and hair tips in real time.
- **Deterministic Seeded Generation** — Uses a reproducible 32-bit LCG PRNG (`resetSeed(20261110)`) in [`src/math.js`](src/math.js) so the bouquet layout is consistent across runs.
- **Zero Build Step** — Pure HTML5, CSS3, and native browser ES modules with no bundler or runtime dependencies.

---

## 🌺 Blossoms in the Scene

| Blossom | Role in Scene | Palette | Geometry Details |
| :--- | :--- | :--- | :--- |
| **Tulip** | Upper-left bloom | Sky blue petals, cobalt center, lime-gold stamens | 4 azimuth petals + 6 stamens |
| **Sunflower** | Right bloom | Amber-gold petals, warm yellow center & stamens | 4 azimuth petals + 6 stamens |
| **Orchid** | Lower-left bloom | Violet-magenta petals, deep plum center, soft lilac stamens | 4 azimuth petals + 6 stamens |
| **Wilted Rose** | Lower-right drooping bloom | Crimson petals, burgundy center | Drooped axis, 4 petals (`n = 8000` base), no stamens |
| **Bud & Foliage** | Top bud, 5 stems & 5 leaves | Olive-green stems, green-plum bud, crimson-tinted leaves | Quadratic Bézier stems + ribbed bud + edge hairs |

*(A `daisy` palette and petal preset are also defined in [`src/scene.js`](src/scene.js) for easy scene customization.)*

---

## 🎨 Rendering Pipeline

Each vertex packs **11 floats (`44` bytes)** into GPU vertex buffers (`aPos`, `aCol`, `aVec`, `aSF`):

```text
buildScene() ──▶ [ pts (POINTS) ]  Opaque surface points (depth test & write ON, alpha = 1.0)
             ──▶ [ conn (LINES) ]  Up to 5,000 subtle cross-petal horizon lines (alpha = 0.25)
             ──▶ [ hair (LINES) ]  Swaying petal & bud rim hairs with depth bias (alpha = 0.75)
```

---

## 🕹️ Controls

| Input | Action |
| :--- | :--- |
| **Move Pointer** | Smoothly tilts the camera (`ay`, `ax`) around the bouquet |
| **`Space`** | Pauses or resumes the wind animation loop |

---

## 📁 Project Structure

```text
flower-garden/
├── assets/
│   └── preview.png    # Captured WebGL2 render output
├── src/
│   ├── main.js        # Entry point bootstrapping scene + renderer
│   ├── math.js        # Deterministic PRNG, vector math, and 3D frame helpers
│   ├── renderer.js    # WebGL2 shaders, VBO setup, resize/input handlers, and frameLoop
│   ├── scene.js       # Parametric petals, stamens, bud, leaves, stems, and scene builder
│   └── styles.css     # Full-viewport dark canvas layout
├── index.html         # Root HTML document
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

Because [`index.html`](index.html) loads ES modules (`<script type="module">`), serve the directory over a local HTTP server:

```bash
git clone https://github.com/mannish01/flower-garden.git
cd flower-garden
python3 -m http.server 8080
```

Then open **`http://localhost:8080`** in any WebGL2-capable browser.

> You can also use any static server of your choice (e.g. `npx serve .` or VS Code Live Server).
