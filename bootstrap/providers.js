// bootstrap/providers.js
import fs from "fs";
import path from "path";
import ProviderException from "../app/Exceptions/ProviderException.js";
import container from "./container.js";
import express from "express";

export default async function registerProviders(app) {
  // Bind the app instance to the container
  container.instance("App", app);
  container.instance("Express", express);

  const providersDir = path.resolve("./app/Providers");
  if (!fs.existsSync(providersDir)) return;

  const files = fs.readdirSync(providersDir).filter((f) => f.endsWith(".js"));
  const providers = [];

  // 1️⃣ Load all providers
  for (const file of files) {
    try {
      const providerModule = await import(path.join(providersDir, file));
      const ProviderClass = providerModule.default || providerModule;

      // Instantiate provider with DI
      const provider = container.instantiate(ProviderClass);
      providers.push(provider);
    } catch (err) {
      console.log(err)
      throw new ProviderException(
        `Failed to load provider "${file}": ${err.message}`
      );
    }
  }

  // 2️⃣ Run all register() methods
  for (const provider of providers) {
    if (typeof provider.register === "function") {
      try {
        await provider.register(app, container);
      } catch (err) {
        throw new ProviderException(
          `Failed to register provider "${provider.constructor.name}": ${err.message}`
        );
      }
    }
  }

  // 3️⃣ Run all boot() methods
  for (const provider of providers) {
    if (typeof provider.boot === "function") {
      try {
        await provider.boot(app, container);
      } catch (err) {
        throw new ProviderException(
          `Failed to boot provider "${provider.constructor.name}": ${err.message}`
        );
      }
    }
  }
}
