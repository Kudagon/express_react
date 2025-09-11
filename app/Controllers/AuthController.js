// app/Controllers/AuthController.js
import Controller from "./Controller.js";

export default class AuthController extends Controller {
  static configureRoutes() {
    return this.prefix("/auth")
      .get("/test", "test", ["LoggingInterceptor"])
      .post("/register", "register", [
        "LoggingInterceptor",
        "TransformInterceptor",
      ])
      .post("/login", "login", ["LoggingInterceptor", "TransformInterceptor"]);
  }

  constructor(authService) {
    super();
    this.authService = authService;
  }

  async test(req, res) {
    return this.success({ message: "Test successful", timestamp: new Date() });
  }

  async register(req, res) {
    const userData = req.body;
    const token = await this.authService.register(userData);
    return this.success({ token }, 201);
  }

  async login(req, res) {
    const { email, password } = req.body;
    const token = await this.authService.login(email, password);
    return this.success({ token });
  }
}
