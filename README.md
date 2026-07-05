# crypto-dashboard-web

A small **Svelte + Vite** frontend that charts 7-day prices for 12 crypto assets.
Frontend for
[crypto-dashboard-api](https://github.com/anasbelbaz/crypto-dashboard-api).

One card per asset — current price, 24h change (green/red with ▲/▼), a 7-day SVG
area/line chart with a hover crosshair + tooltip, and 7-day change. No chart
library; the chart is hand-rolled SVG. Chart colors come from a colorblind-safe
categorical palette, and a **Table** toggle provides a non-visual view. Light and
dark modes both supported.

## Run

You need the Go API running first (see
[crypto-dashboard-api](https://github.com/anasbelbaz/crypto-dashboard-api)):

```sh
# in the api repo
go run .            # :8080

# here
npm install
npm run dev         # http://localhost:5173  (proxies /api to :8080)
```

Then open **http://localhost:5173**.

The dev server proxies `/api` to `http://localhost:8080` (see `vite.config.js`).
Point it elsewhere by editing that proxy target.

## Build

```sh
npm run build       # static output in dist/
```

Serve `dist/` from any static host and point it at your deployed API.

## License

MIT
