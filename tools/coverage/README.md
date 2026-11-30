# Rivet Circuit coverage

On Node 24, run `npm ci --prefix tools/coverage --ignore-scripts`, then
`npm run coverage`. The report covers the four authored runtime modules:
engine, storage, renderer and app entry. The percentages are report-only.

The fixtures exercise actual input callbacks, match result persistence and
recorded canvas calls using DOM, canvas and frame-clock stand-ins. They do
not verify browser layout, pixels, or sound. The separate existing build,
test, and Pages workflows are unchanged.
