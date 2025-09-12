// app/Services/AuthService.js

import { Op } from "sequelize";
import jwt from "jsonwebtoken";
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
    const user = await this.userModel.findOne({
      where: { email: email.toLowerCase() },
      attributes: {
        include: ["password"], // This is the correct way
      },
    });

    if (!user || !(await user.verifyPassword(password))) {
      throw new Error("Invalid credentials");
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" } // token validity
    );

    return {
      user: user.toJSON(),
      token,
      message: "Login successful",
    };
  }

  async me(token) {
    try {
      // verify JWT
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // fetch user from DB
      const user = await this.userModel.findByPk(decoded.id, {
        attributes: { exclude: ["password"] },
      });
      return user;
    } catch (error) {
      throw new Error(error);
    }
  }
}

export default AuthService;
