// This script scrapes data from OpenStreetMap.
// To run this, execute 'npm run scrapeOSMData'.
const fs = require('fs');
const request = require('request');
const { DOMParser } = require('xmldom');
const osmtogeojson = require('osmtogeojson');

// Set OVERPASS_API to use a different Overpass server's /api/map URL.
// Public servers are listed at
// https://wiki.openstreetmap.org/wiki/Overpass_API#Public_Overpass_API_instances
const apiBase = process.env.OVERPASS_API || 'https://overpass-api.de/api/map';

const maxAttempts = 3;
const retryDelaySeconds = 30;

const sleep = seconds =>
  new Promise(resolve => setTimeout(resolve, seconds * 1000));

// Resolves with the response body. Rejects if the request fails
// or the server responds with anything other than HTTP 200.
const download = url =>
  new Promise((resolve, reject) => {
    const options = { url, gzip: true, timeout: 5 * 60 * 1000 };
    request(options, (error, response, body) => {
      if (error) {
        return reject(error);
      }
      if (response.statusCode !== 200) {
        return reject(new Error(
          `Overpass API responded with HTTP ${response.statusCode}: ` +
          String(body).slice(0, 300)
        ));
      }
      resolve(body);
    });
  });

// The public Overpass servers are often busy, so try a few times.
const downloadWithRetries = async url => {
  for (let attempt = 1; ; attempt++) {
    try {
      return await download(url);
    } catch (error) {
      if (attempt >= maxAttempts) {
        throw error;
      }
      console.log(`${error.message}\nRetrying in ${retryDelaySeconds} seconds...`);
      await sleep(retryDelaySeconds);
    }
  }
};

exports.fetchRawGeoJSON = async options => {
  const {
    geoBoundingBox,
    outputFilePath
  } = options;

  const xml = await downloadWithRetries(`${apiBase}?bbox=${geoBoundingBox}`);

  // Overpass reports some errors, such as timeouts,
  // inside an otherwise successful response.
  const remark = /<remark>([\s\S]*?)<\/remark>/.exec(xml);
  if (remark) {
    throw new Error(`Overpass API error: ${remark[1].trim()}`);
  }

  const parser = new DOMParser();
  const dom = parser.parseFromString(xml, 'text/xml');
  const geo = osmtogeojson(dom);

  if (geo.features.length === 0) {
    throw new Error(`No OpenStreetMap features found in ${geoBoundingBox}`);
  }

  await fs.promises.writeFile(outputFilePath, JSON.stringify(geo));
};
