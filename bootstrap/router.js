// bootstrap/router.js
import express from "express";
import fs from "fs";
import path from "path";
import container from "./container.js";
import ProviderException from "../app/Exceptions/ProviderException.js";

export default async function registerRoutes(app) {
  const router = express.Router();
  const controllersDir = path.resolve("./app/Http/Controllers");

  if (!fs.existsSync(controllersDir)) {
    console.log("⚠️  No controllers directory found");
    return;
  }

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
  app.get("*", async (req, res) => {
    res.render("app");
  });
  console.log("✅ All routes registered");
}
