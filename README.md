# map-app

A prototype map of the MIT campus, drawn with Mapbox GL JS from OpenStreetMap data. The colors are loosely based on [whereis.mit.edu](https://whereis.mit.edu/).

Live preview: https://stamen.github.io/map-app/

## Data

`npm run scrapeOSMData` downloads OpenStreetMap data for the campus from the [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API), keeps only the properties the map style uses, and saves the result as `public/campus.json`. The bounding box is set in `scrapeOSMData/index.js`.

If the main Overpass server is busy, set `OVERPASS_API` to another server's `/api/map` URL. [Public servers are listed on the OpenStreetMap wiki](https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances).

## Development

Use Node 18 or newer.

```
npm install
npm run scrapeOSMData
npm start
```

The project uses Create React App 2, which needs OpenSSL's legacy provider on current versions of Node. `.npmrc` turns it on for npm scripts.

## Deployment

Every push to `master` runs `.github/workflows/deploy.yml`, which downloads fresh data, builds the site and publishes it to GitHub Pages. To redeploy without changing the code, for example to pick up new OpenStreetMap edits, run the workflow from the repository's Actions tab.

Map data © OpenStreetMap contributors, available under the [Open Database License](https://www.openstreetmap.org/copyright).
