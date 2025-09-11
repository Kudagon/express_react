// app/Controllers/AuthController.js
import Controller from "./Controller.js";

export default class AuthController extends Controller {
  static configureRoutes() {
    return this.prefix("/auth")
      .post("/register", "register")
      .post("/login", "login");
  }

  constructor(authService) {
    super();
    this.authService = authService;
  }

  async register(req, res) {
    try {
      console.log('here');
      return this.error(res, 'All fields are required', 400);

      const { username, fullname, email, password } = req.body;

      // Basic validation
      if (!username || !fullname || !email || !password) {
        return this.error(res, 'All fields are required', 400);
      }

      if (password.length < 6) {
        return this.error(res, 'Password must be at least 6 characters', 400);
      }

      const result = await this.authService.register({
        username,
        fullname,
        email,
        password
      });

      return this.success(res, result, 201);
    } catch (error) {
      return this.error(res, error.message, 400);
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return this.error(res, 'Email and password are required', 400);
      }

      const result = await this.authService.login(email, password);
      return this.success(res, result);
    } catch (error) {
      return this.error(res, error.message, 401);
    }
  }
}