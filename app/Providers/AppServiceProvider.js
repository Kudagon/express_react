// app/Providers/AppServiceProvider.js
import { Provider } from "./Provider.js";
import fs from "fs";
import path from "path";
export class AppServiceProvider extends Provider {
  static priority = 8;

  async register(app, container) {
    await this.registerServices(container);
    await this.registerControllers(container);
  }

  async registerServices(container) {
    const servicesDir = path.resolve("./app/Services");

    if (!fs.existsSync(servicesDir)) {
      console.log("ℹ️  No services directory found");
      return;
    }

    const files = fs
      .readdirSync(servicesDir)
      .filter((f) => f.endsWith(".js") && !f.startsWith("."));

    for (const file of files) {
      try {
          const servicePath = path.join(servicesDir, file);
          const serviceModule = await import(servicePath);
          const ServiceClass = serviceModule.default || serviceModule;
          
        const serviceName = this.getClassName(file);
        
        // Resolve models for services that declare them
        let modelDependencies = [];
        if (Array.isArray(ServiceClass.models)) {
            modelDependencies = ServiceClass.models.map(
                (modelName) => `Model.${modelName}`
            );
        }
        // Use custom DI for services with declared models
        const instance = container.resolveWithCustomDependencies(
          ServiceClass,
          ServiceClass.models
        );
        // console.log(modelDependencies, serviceName);
        // process.exit(1);

        container.singleton(`Service.${serviceName}`, instance);

        // console.log(
        //   `✅ Registered service: Service.${serviceName} with ${modelDependencies.length} models`
        // );
      } catch (error) {
        console.error(`❌ Failed to load service ${file}:`, error.message);
      }
    }
  }

  async registerControllers(container) {
    const controllersDir = path.resolve("./app/Controllers");

    if (!fs.existsSync(controllersDir)) {
      console.log("ℹ️  No controllers directory found");
      return;
    }

    const files = fs
      .readdirSync(controllersDir)
      .filter(
        (f) => f.endsWith(".js") && f !== "Controller.js" && !f.startsWith(".")
      );

    for (const file of files) {
      try {
        const controllerPath = path.join(controllersDir, file);
        const controllerModule = await import(controllerPath);
        const ControllerClass = controllerModule.default || controllerModule;

        const controllerName = this.getClassName(file);

        // Resolve services for controllers that declare them
        let serviceDependencies = [];
        if (Array.isArray(ControllerClass.services)) {
          serviceDependencies = ControllerClass.services.map(
            (serviceName) => `Service.${serviceName}`
          );
        }

        // Use custom DI for controllers with declared services
        const instance = container.resolveWithCustomDependencies(
          ControllerClass,
          serviceDependencies
        );
        container.singleton(`Controller.${controllerName}`, instance);

        // console.log(
        //   `✅ Registered controller: Controller.${controllerName} with ${serviceDependencies.length} services`
        // );
      } catch (error) {
        console.error(`❌ Failed to load controller ${file}:`, error.message);
      }
    }
  }

  getClassName(filename) {
    return path
      .basename(filename, ".js")
      .split(/[-\s_]+/)
    //   .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
      .join("");
  }
}

export default AppServiceProvider;
