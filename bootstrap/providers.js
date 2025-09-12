// bootstrap/providers.js
import fs from "fs";
import path from "path";
import ProviderException from "../app/Exceptions/ProviderException.js";
import { createContainer } from "./container.js";
import express from "express";

export default async function registerProviders(app) {
  const container = createContainer();

  // Bind the app instance to the container
  container.instance("App", app);
  container.instance("Express", express);

  const providersDir = path.resolve("./app/Providers");
  if (!fs.existsSync(providersDir)) return container;

  let providers = [];
  providers = await discoverProviders(providersDir, container);

  // 2️⃣ Sort providers by priority (highest first)
  providers.sort((a, b) => b.priority - a.priority);
  

  // Run register methods
  for (const provider of providers) {
    if (typeof provider.instance.register === "function") {
      try {
        await provider.instance.register(app, container);
      } catch (err) {
        throw new ProviderException(
          `Failed to register provider "${provider.constructor.name}": ${err.message}`
        );
      }
    }
  }

  // Run boot methods
  for (const provider of providers) {
    if (typeof provider.instance.boot === "function") {
      try {
        await provider.instance.boot(app, container);
      } catch (err) {
        throw new ProviderException(
          `Failed to boot provider "${provider.constructor.name}": ${err.message}`
        );
      }
    }
  }

  return container;
}

async function discoverProviders(providersDir, container) {
  const files = fs.readdirSync(providersDir).filter((f) => f.endsWith(".js"));
  const providers = [];

  for (const file of files) {
    try {
      if (file == "Provider.js") continue;
      const providerPath = path.join(providersDir, file);
      const providerModule = await import(providerPath);
      const ProviderClass = providerModule.default || providerModule;

      const provider = container.instantiate(ProviderClass);
      providers.push({
        instance: provider,
        path: providerPath,
        priority: ProviderClass.priority || 0,
        name: ProviderClass.name,
      });

    } catch (err) {
      throw new ProviderException(
        `Failed to load provider "${file}": ${err.message}`
      );
    }
  }

  return providers;
}
