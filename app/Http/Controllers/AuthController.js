// app/Http/Controllers/AuthController.js
import Controller from "./Controller.js";

export default class AuthController extends Controller {
  static configureRoutes() {
    return this.prefix("/auth")
      .get("/test", "test")
      .post("/register", "register")
      .post("/login", "login");
  }

  constructor(authService) {
    super();
    this.authService = authService;
  }

  async test(req, res) {
    return this.success(res, { h: 1 }, 200);
  }

  async register(req, res) {
    try {
      const userData = req.body;
      const token = await this.authService.register(userData);
      return this.success(res, { token }, 201);
    } catch (error) {
      return this.error(res, error.message, 400);
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      const token = await this.authService.login(email, password);
      return this.success(res, { token });
    } catch (error) {
      return this.error(res, error.message, 401);
    }
  }
}
