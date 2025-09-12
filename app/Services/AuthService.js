// app/Services/AuthService.js

import { Op } from "sequelize";
export class AuthService {
  static models = ["Model.UserModel"];
  constructor(UserModel) {
    this.userModel = UserModel;
  }

  async register(userData) {
    const { username, fullname, email, password } = userData;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({
      where: {
        [Op.or]: [
          { email: email.toLowerCase() },
          { username: username.toLowerCase() },
        ],
      },
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        throw new Error("Email address already registered");
      }
      if (existingUser.username === username.toLowerCase()) {
        throw new Error("Username already taken");
      }
    }

    // Create new user
    const user = await this.userModel.create({
      username: username.toLowerCase(),
      fullname: fullname.trim(),
      email: email.toLowerCase(),
      password: password,
    });

    return {
      user: user.toJSON(),
      message: "Registration successful",
    };
  }

  async login(email, password) {
    console.log("Querying login with:", {
      where: { email: email.toLowerCase() },
    });
    const user = await this.userModel.scope("withSensitive").findOne({
      where: { email: email.toLowerCase() },
    });

    if (!user || !(await user.verifyPassword(password))) {
      throw new Error("Invalid credentials");
    }

    return {
      user: user.toJSON(),
      message: "Login successful",
    };
  }
}

export default AuthService;
