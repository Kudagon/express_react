// app/Providers/InterceptorProvider.js
import { Provider } from "./Provider.js";
import fs from "fs";
import path from "path";
import ProviderException from "../Exceptions/ProviderException.js";

export class InterceptorProvider extends Provider {
  async register(app, container) {
    const interceptorsDir = path.resolve("./app/Interceptors");

    if (!fs.existsSync(interceptorsDir)) {
    //   console.log("ℹ️  No interceptors directory found");
      return;
    }

    const files = fs
      .readdirSync(interceptorsDir)
      .filter((f) => f.endsWith(".js") && f !== "Interceptor.js");

    for (const file of files) {
      try {
        const interceptorPath = path.join(interceptorsDir, file);
        const interceptorModule = await import(interceptorPath);
        const InterceptorClass = interceptorModule.default || interceptorModule;

        // Register interceptor with container
        const interceptorName = this.getInterceptorName(file);
        container.singleton(`Interceptor.${interceptorName}`, InterceptorClass);

      } catch (error) {
        throw new ProviderException(`❌ Failed to load interceptor ${file}: ${error.message}`);
      }
    }
  }

  getInterceptorName(filename) {
    return path
      .basename(filename, ".js")
      .split(/[-\s_]+/)
      .join("");
  }
}

export default InterceptorProvider;
