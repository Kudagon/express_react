// app/Services/AuthService.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Injectable, Inject } from "../Decorators/index.js";

@Injectable()
export class AuthService {
  @Inject("UserModel")
  userModel;
  constructor() {
    this.userModel = userModel;
    this.jwtSecret = process.env.JWT_SECRET || "fallback-secret";
  }

  async register(userData) {
    // Check if user already exists
    const existingUser = await this.userModel.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(userData.password, 12);

    const user = await this.userModel.create({
      ...userData,
      password: hashedPassword,
    });

    return this.generateToken(user);
  }

  async login(email, password) {
    const user = await this.userModel.findOne({ where: { email } });

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      throw new Error("Invalid credentials");
    }

    return this.generateToken(user);
  }

  generateToken(user) {
    return jwt.sign({ userId: user.id, email: user.email }, this.jwtSecret, {
      expiresIn: "24h",
    });
  }
}

export default AuthService;
