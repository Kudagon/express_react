// bootstrap/app.js
import express from "express";
import fs from "fs";
import path from "path";
import "express-async-errors"; // allows async/await errors to propagate

// Core Middlewares
import compression from "compression";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import { RateLimiterMemory } from "rate-limiter-flexible";

// Providers & Routes
import registerProviders from "./providers.js";
import webRoutes from "../routes/web.js";
import apiRoutes from "../routes/api.js";

// Exception Handlers
import NotFoundException from "../app/Exceptions/NotFoundException.js";
import errorHandler from "../app/Exceptions/Handler.js";

const app = express();

// ------------------------------
// Helper Loader with Cache
// ------------------------------
const helperCache = {}; // simple in-memory cache

async function loadHelpers() {
  const helpersDir = path.resolve("./app/Helpers");
  if (!fs.existsSync(helpersDir)) return;

  const files = fs.readdirSync(helpersDir).filter((f) => f.endsWith(".js"));

  for (const file of files) {
    if (helperCache[file]) {
      Object.assign(app.locals, helperCache[file]);
      continue;
    }

    try {
      const module = await import(path.join(helpersDir, file));
      helperCache[file] = module; // cache the module
      Object.assign(app.locals, module);
    } catch (err) {
      // Throwing here will be caught by top-level await
      throw new Error(`Failed to load helper "${file}": ${err.message}`);
    }
  }
}

// Load helpers before starting routes
await loadHelpers();

// Only enable Vite dev server in CSP during development
const cspDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'"],
};

// Allow Vite dev server scripts and styles in development
if (process.env.NODE_ENV !== "production") {
  const DEV_HOST = process.env.VITE_DEV_SERVER_HOST || "localhost";
  const DEV_PORT = process.env.VITE_DEV_SERVER_PORT || 5173;
  const DEV_URL = `http://${DEV_HOST}:${DEV_PORT}`;
  const DEV_WS = `ws://${DEV_HOST}:${DEV_PORT}`;
  
  cspDirectives.scriptSrc.push(DEV_URL);
  cspDirectives.styleSrc.push(DEV_URL);
  cspDirectives.workerSrc = ["'self'", "blob:"];
  cspDirectives.connectSrc = ["'self'", DEV_WS]; // allow HMR WS
}

// ------------------------------
// 1. Core Middlewares
// ------------------------------
app.use(compression());
// Use helmet with custom CSP
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: cspDirectives,
    },
  })
);
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting
const rateLimiter = new RateLimiterMemory({
  points: 100, // 100 requests
  duration: 15 * 60, // per 15 minutes
});
app.use(async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({ message: "Too Many Requests" });
  }
});

// ------------------------------
// 2. Service Providers
// ------------------------------
registerProviders(app);

// ------------------------------
// 3. View Engine (EJS)
// ------------------------------
app.set("view engine", "ejs");
app.use(express.static(path.resolve("./public")));
app.set("views", "./resources/views");

// ------------------------------
// 4. Routes
// ------------------------------
app.use("/api", apiRoutes);
app.use("/", webRoutes);

// ------------------------------
// 5. Exception Handling
// ------------------------------
// Handle 404 (route not found)
app.use((req, res, next) => {
  throw new NotFoundException(`Route ${req.originalUrl} not found`);
});

// Centralized error handler
app.use(errorHandler);

export default app;
