//vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ quiet: true }); // Load .env variables

const VITE_HOST = process.env.VITE_DEV_SERVER_HOST || "localhost";
const VITE_PORT = parseInt(process.env.VITE_DEV_SERVER_PORT, 10) || 5173;
const APP_URL = process.env.APP_URL;

export default defineConfig({
  plugins: [
    react({
      include: "**/*.{jsx,tsx,js,ts}", // make sure your main.jsx is included
      babel: {
        plugins: [
          ["@babel/plugin-proposal-decorators", { legacy: true }],
          ["@babel/plugin-proposal-class-properties", { loose: true }],
        ],
      },
    }),
    tailwindcss({
      source: [
        "./resources/js/**/*.{js,jsx,ts,tsx}",
        "./resources/views/**/*.ejs",
        "./public/index.html",
      ],
    }),
  ],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./setupTests.js",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "**/__tests__/**", "**/*.config.js"],
    },
  },
  root: "./resources/js",
  base: "/",
  build: {
    outDir: path.resolve(__dirname, "public/build"),
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      input: path.resolve(__dirname, "resources/js/main.jsx"),
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "resources/js"),
    },
  },
  server: {
    host: VITE_HOST,
    port: VITE_PORT,
    strictPort: true,
    open: false,
    proxy: {
      "/api": `${APP_URL}`,
    },
  },
});
