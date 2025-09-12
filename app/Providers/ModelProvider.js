// app/Providers/ModelProvider.js
import { Provider } from "./Provider.js";
import fs from "fs";
import path from "path";

export class ModelProvider extends Provider {
  static priority = 9;
  async register(app, container) {
    const modelsDir = path.resolve("./app/Models");

    if (!fs.existsSync(modelsDir)) {
      console.log("ℹ️  No models directory found");
      return;
    }

    const files = this.getModelFiles(modelsDir);
    const modelClasses = [];

    for (const file of files) {
      try {
        const modelPath = path.join(modelsDir, file);
        const ModelClass = await this.loadModel(modelPath);
        const modelName = this.getModelName(file);
        // console.log(modelName)
        container.bind(`Model.${modelName}`, ModelClass);
        modelClasses.push(ModelClass);

        // console.log(`✅ Loaded model: ${modelName}`);
      } catch (error) {
        console.error(`❌ Failed to load model ${file}:`, error.message);
        // Don't throw to allow other models to load
      }
    }

    container.instance("ModelClasses", modelClasses);
    // console.log(`✅ Registered ${modelClasses.length} models`);
  }

  async boot(app, container) {
    try {
      const db = container.resolve("Database");
      const modelClasses = container.resolve("ModelClasses") || [];

      // Initialize all models
      this.initializeModels(modelClasses, db);

      // console.log(`✅ ${modelClasses.length} models initialized`);
    } catch (error) {
      console.error("❌ Model boot failed:", error.message);
      // Don't throw to allow app to continue
    }
  }

  getModelFiles(modelsDir) {
    return fs
      .readdirSync(modelsDir)
      .filter(
        (f) =>
          f.endsWith(".js") &&
          f !== "Model.js" &&
          f !== "index.js" &&
          !f.startsWith(".")
      );
  }

  async loadModel(filePath) {
    const modelModule = await import(filePath);
    return modelModule.default || modelModule;
  }

  initializeModels(modelClasses, db) {
    let initializedCount = 0;

    modelClasses.forEach((ModelClass) => {
      try {
        // Try different initialization patterns
        if (typeof ModelClass.init === "function") {
          ModelClass.init(db); // Pass sequelize instance, not db object
          initializedCount++;
        } else if (typeof ModelClass.initialize === "function") {
          ModelClass.initialize(db);
          initializedCount++;
        } else if (typeof ModelClass.initModel === "function") {
          ModelClass.initModel(db); // Pass sequelize instance
          initializedCount++;
        } else {
          console.warn(
            `⚠️  Model ${ModelClass.name} has no initialization method`
          );
        }
      } catch (error) {
        console.error(
          `❌ Failed to initialize ${ModelClass.name}:`,
          error.message
        );
      }
    });

    return initializedCount;
  }

  getModelName(filename) {
    const name = path
      .basename(filename, ".js")
      .split(/[-\s_]+/)
      // .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join("");

    return name || filename.replace(".js", "");
  }
}

export default ModelProvider;
