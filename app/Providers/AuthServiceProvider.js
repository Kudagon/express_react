// app/Providers/AuthServiceProvider.js
import { Provider } from "./Provider.js";

export class AuthServiceProvider extends Provider {
  async register(app, container) {
    // Use a factory function to create AuthService with proper dependencies
    container.singleton("AuthService", () => {
      const userModel = container.resolve("UserModel");
      return new AuthService(userModel);
    });
  }

  async boot(app, container) {
    // console.log("✅ Auth service provider booted");
  }
}

export default AuthServiceProvider;
