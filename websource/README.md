# ReMinecraftPE Web Source

The `websource/` directory packages the existing ReMinecraftPE engine for the web. It provides the static
assets required to host the WebAssembly build that is produced by the existing `build-wasm` scripts.

## Prerequisites

1. Prepare the game assets under `game/assets/` as described in the project root `README.md`.
2. Install the Emscripten toolchain dependencies (CMake, Ninja, etc.).
3. Build the WebAssembly target using the helper script for your platform:

   ```sh
   ./build-wasm.sh
   ```

   The resulting files will be written to `./wasm/dist/`.

## Populate the web bundle

Copy the build output into `websource/build/`. A helper script is provided to mirror the contents of the
`wasm/dist/` directory and to include the cross-origin isolation service worker that browsers require for
SharedArrayBuffer usage.

```sh
python3 websource/prepare_web_bundle.py
```

You can also point the script at a custom build directory:

```sh
python3 websource/prepare_web_bundle.py --dist ../custom/wasm/dist
```

After the command runs you should have files similar to:

```
websource/
├── build/
│   ├── reminecraftpe.data
│   ├── reminecraftpe.js
│   ├── reminecraftpe.wasm
│   └── service-worker.js
├── index.html
└── ...
```

> **Tip:** The `websource/.gitignore` file excludes the `build/` directory so that large wasm outputs are not
> accidentally committed.

## Running locally

Serve the `websource/` directory through any static HTTP server. For quick testing you can run:

```sh
python3 -m http.server --directory websource 8080
```

Then open <http://localhost:8080> in a browser that supports WebAssembly (Chrome, Firefox, Edge, or Safari).

The launch page exposes options that mimic the behaviour of the stock `wasm_shell.html` but adds status updates
and documentation for hosting. Once the runtime initialises the ReMinecraftPE canvas will take over the page.

## Deploying

Upload the entire `websource/` directory (after running `prepare_web_bundle.py`) to your static hosting provider.
Most CDNs and object stores work out of the box. Make sure the server is configured to deliver the `.wasm` file
with the `application/wasm` MIME type and that caching headers suit your deployment.

If your hosting platform strips the `Cross-Origin-Embedder-Policy` or `Cross-Origin-Opener-Policy` headers you may
need to provide them manually. The included service worker sets these headers when requests are served through the
worker, but some managed hosts require additional configuration.

## Customisation

The HTML, CSS, and JavaScript files inside `websource/` are intentionally lightweight. Feel free to brand the page
or extend it with loading indicators and asset download progress bars. The important part is to preserve the
initialisation flow in `scripts/bootstrap.js`, which mirrors the logic used by the upstream `wasm_shell.html`.
