// app/Http/Controllers/AuthController.js
import { Controller, Post, Body, Res } from '../../Decorators/index.js';
import { Injectable, Inject } from '../../Decorators/index.js';

@Injectable()
@Controller('/auth')
export class AuthController {
  constructor(@Inject('AuthService') authService) {
    this.authService = authService;
  }

  @Post('/register')
  async register(@Body() userData, @Res() res) {
    try {
      const token = await this.authService.register(userData);
      return res.json({ token });
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  @Post('/login')
  async login(@Body() body, @Res() res) {
    try {
      const { email, password } = body;
      const token = await this.authService.login(email, password);
      return res.json({ token });
    } catch (error) {
      return res.status(401).json({ error: error.message });
    }
  }
}

export default AuthController;