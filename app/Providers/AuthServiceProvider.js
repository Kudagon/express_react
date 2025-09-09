// app/Providers/AuthServiceProvider.js
import { Provider } from './Provider.js';
import { AuthService } from '../Services/AuthService.js';

export class AuthServiceProvider extends Provider {
  async register(app, container) {
    container.singleton('AuthService', AuthService);
    console.log('✅ Auth service provider registered');
  }

  async boot(app, container) {
    // You can perform any boot operations here
    console.log('✅ Auth service provider booted');
  }
}

export default AuthServiceProvider;