// bootstrap/router.js
import express from "express";
import fs from "fs";
import path from "path";
import ProviderException from "../app/Exceptions/ProviderException.js";
import NotFoundException from "../app/Exceptions/NotFoundException.js";

export default async function registerRoutes(app,container) {
  const router = express.Router();
  const controllersDir = path.resolve("./app/Controllers");

  if (!fs.existsSync(controllersDir)) {
    throw new ProviderException("No controllers directory found.");
  }

  // Apply global interceptors to all routes
  applyGlobalInterceptors(router, container);

  const files = fs
    .readdirSync(controllersDir)
    .filter((f) => f.endsWith(".js") && f !== "Controller.js");

  for (const file of files) {
    try {
      const controllerModule = await import(path.join(controllersDir, file));
      const ControllerClass = controllerModule.default || controllerModule;
      ControllerClass.registerRoutes(router, container);
    } catch (error) {
      throw new ProviderException(
        `❌ Failed to load controller ${file}: ${error.message}`
      );
    }
  }

  app.use("/api", router);
  app.all("/api/*", (req, res, next) => {
    next(new NotFoundException("The requested endpoint was not found"));
  });
  app.get("*", async (req, res) => {
    res.render("app");
  });
}

// Apply global interceptors to all routes
function applyGlobalInterceptors(router, container) {
  const globalInterceptors = ["LoggingInterceptor"]; // Add global interceptors here

  router.use(async (req, res, next) => {
    try {
      const interceptors = globalInterceptors.map((name) =>
        container.resolve(`Interceptor.${name}`)
      );

      const chain = interceptors.reduceRight(
        (nextInterceptor, interceptor) => async () => {
          await interceptor.intercept(req, res, nextInterceptor);
        },
        next
      );

      await chain();
    } catch (error) {
      next(error);
    }
  });
}
