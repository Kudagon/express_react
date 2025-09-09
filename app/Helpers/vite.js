// app/Helpers/vite.js
import fs from "fs";
import path from "path";

const DEV_HOST = process.env.VITE_DEV_SERVER_HOST || "localhost";
const DEV_PORT = process.env.VITE_DEV_SERVER_PORT || 5173;
const DEV_URL = `http://${DEV_HOST}:${DEV_PORT}`;
const MANIFEST_FILE = path.resolve("public/build/.vite/manifest.json");

let cachedManifest = null;

/**
 * Returns true if we're in development and Vite dev server is likely running.
 */
function isDevServer() {
  return process.env.NODE_ENV !== "production";
}

/**
 * Load Vite manifest for production.
 */
function loadManifest() {
  if (cachedManifest !== null) return cachedManifest;
  if (!fs.existsSync(MANIFEST_FILE)) return null;

  try {
    cachedManifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, "utf-8"));
  } catch (err) {
    console.error("Vite manifest parse error:", err);
    cachedManifest = null;
  }

  return cachedManifest;
}

/**
 * Inject Vite HMR client in development.
 */
export function viteClient() {
  if (isDevServer()) {
    return `<script type="module" src="${DEV_URL}/@vite/client"></script>`;
  }
  return "";
}

/**
 * Generate tags for CSS / JS entries
 * @param {string|string[]} entries - Entry files like ['main.jsx', 'app.css']
 */
export function vite(entries = []) {
  if (!Array.isArray(entries)) entries = [entries];

  const tags = [];

  if (isDevServer()) {
    // Dev: load from Vite dev server
    entries.forEach((entry) => {
      if (entry.endsWith(".css")) {
        tags.push(`<link rel="stylesheet" href="${DEV_URL}/${entry}">`);
      } else {
        tags.push(`<script type="module" src="${DEV_URL}/${entry}"></script>`);
      }
    });
    return tags.join("\n");
  }

  // Prod: load from manifest
  const manifest = loadManifest();
  if (!manifest) return "<!-- vite: manifest not found -->";

  entries.forEach((entry) => {
    const chunk = manifest[entry];
    if (!chunk) return tags.push(`<!-- vite: missing entry ${entry} -->`);

    // CSS
    (chunk.css || []).forEach((css) => {
      tags.push(`<link rel="stylesheet" href="/build/${css}">`);
    });

    // JS
    tags.push(
      chunk.file.endsWith(".css")
        ? `<link rel="stylesheet" href="/build/${chunk.file}">`
        : `<script type="module" src="/build/${chunk.file}"></script>`
    );
  });

  return tags.join("\n");
}
