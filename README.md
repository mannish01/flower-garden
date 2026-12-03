# Flower Garden

Interactive WebGL2 procedural point-cloud and strand-hair flower garden featuring mixed blossoms (tulip, sunflower, orchid, and a wilted rose) with flowing wind animation.

## Project Structure

```text
flower-garden/
├── index.html        # Entry HTML page
├── src/
│   ├── main.js       # App bootstrap
│   ├── math.js       # Deterministic PRNG and 3D vector/frame helpers
│   ├── renderer.js   # WebGL2 shaders, buffers, and animation loop
│   ├── scene.js      # Procedural petal, stamen, bud, leaf, and stem generator
│   └── styles.css    # Full-viewport canvas styling
└── .gitignore
```

## Run Locally

Serve the project over HTTP (required for ES module imports):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a WebGL2-capable browser.

## Controls

- **Move pointer:** Tilt camera view
- **Space:** Pause / resume animation
