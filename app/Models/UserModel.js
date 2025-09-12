// app/Models/UserModel.js
import { DataTypes } from "sequelize";
import { Model } from "./Model.js";
import bcrypt from "bcryptjs";

export class UserModel extends Model {
  static init(sequelize) {
    return super.init(
      {
        username: {
          type: DataTypes.STRING(50),
          allowNull: false,
          unique: {
            name: "users_username_unique",
            msg: "Username already exists",
          },
          validate: {
            len: {
              args: [3, 50],
              msg: "Username must be between 3 and 50 characters",
            },
            is: {
              args: /^[a-zA-Z0-9_]+$/,
              msg: "Username can only contain letters, numbers, and underscores",
            },
          },
        },
        fullname: {
          type: DataTypes.STRING(100),
          allowNull: false,
          validate: {
            len: {
              args: [2, 100],
              msg: "Full name must be between 2 and 100 characters",
            },
          },
        },
        email: {
          type: DataTypes.STRING(255),
          allowNull: false,
          unique: {
            name: "users_email_unique",
            msg: "Email address already exists",
          },
          validate: {
            isEmail: {
              msg: "Please provide a valid email address",
            },
          },
          set(email) {
            this.setDataValue("email", email.toLowerCase().trim());
          },
        },
        password: {
          type: DataTypes.STRING(255),
          allowNull: false,
          validate: {
            len: {
              args: [6, 255],
              msg: "Password must be at least 6 characters",
            },
          },
        },
      },
      {
        sequelize,
        tableName: "users",
        modelName: "user",
        hooks: {
          beforeSave: async (user) => {
            if (user.changed("password") && user.password) {
              user.password = await bcrypt.hash(user.password, 12);
            }
            if (user.changed("email") && user.email) {
              user.email = user.email.toLowerCase().trim();
            }
          },
        },
        defaultScope: {
          attributes: { exclude: ["password"] },
        },
        scopes: {
          withSensitive: {
            attributes: { include: ["password"] },
          },
        },
      }
    );
  }

  // Instance method to verify password
  async verifyPassword(password) {
    return bcrypt.compare(password, this.password);
  }

  // Remove password from JSON output
  toJSON() {
    const values = { ...this.get() };
    delete values.password;
    return values;
  }
}

export default UserModel;
