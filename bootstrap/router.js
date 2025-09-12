// bootstrap/router.js
import express from "express";
import fs from "fs";
import path from "path";
import ProviderException from "../app/Exceptions/ProviderException.js";
import NotFoundException from "../app/Exceptions/NotFoundException.js";

export default async function registerRoutes(app, container) {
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
      
      // Get the pre-resolved controller instance from container
      const controllerName = getClassName(file);
      const controllerInstance = container.resolve(`Controller.${controllerName}`);
      
      // Register routes using the pre-resolved instance
      ControllerClass.registerRoutesWithInstance(router, container, controllerInstance);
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


// Add this method to Controller class


// Helper function to get class name from filename
function getClassName(filename) {
  return path
    .basename(filename, ".js")
    .split(/[-\s_]+/)
    // .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join("");
}

// Apply global interceptors to all routes
function applyGlobalInterceptors(router, container) {
  const globalInterceptors = ["LoggingInterceptor"];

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