// app/Controllers/AuthController.js
import Controller from "./Controller.js";

export default class AuthController extends Controller {
  static configureRoutes() {
    return this.prefix("/auth")
      .post("/register", "register")
      .post("/login", "login");
  }
  static services = ["AuthService"];

  constructor(authService) {
    super();
    this.authService = authService;
    // console.log('right',authService);
  }

  async register(req, res) {
    try {
      const { username, fullname, email, password } = req.body;

      // Basic validation
      if (!username || !fullname || !email || !password) {
        return this.error("All fields are required", 400);
      }

      if (password.length < 6) {
        return this.error("Password must be at least 6 characters", 400);
      }
      // console.log(this.authService);

      const result = await this.authService.register({
        username,
        fullname,
        email,
        password,
      });

      return this.success(result, 201);
    } catch (error) {
      return this.error(error.message, 500);
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return this.error("Email and password are required", 400);
      }

      const result = await this.authService.login(email, password);
      return this.success(result);
    } catch (error) {
      return this.error(error.message, 401);
    }
  }
}
