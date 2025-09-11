// app/Models/User.js
import { DataTypes, Op } from "sequelize";
import { Model } from "./Model.js";
import bcrypt from "bcryptjs";

export class User extends Model {
  // ============ ASSOCIATIONS (COMMENTED OUT FOR NOW) ============
  /*
  static associate(models) {
    // Example associations (uncomment when needed):
    
    // One-to-Many: User has many Posts
    this.hasMany(models.Post, {
      foreignKey: 'user_id',
      as: 'posts',
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    
    // One-to-One: User has one Profile
    this.hasOne(models.Profile, {
      foreignKey: 'user_id',
      as: 'profile',
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    
    // Many-to-Many: User belongs to many Roles
    this.belongsToMany(models.Role, {
      through: 'user_roles',
      foreignKey: 'user_id',
      otherKey: 'role_id',
      as: 'roles',
      timestamps: false
    });
  }
  */

  // ============ MODEL DEFINITION ============
  static init(sequelize) {
    return super.init(
      {
        // Primary Key
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          comment: "Primary identifier for the user",
        },

        // Personal Information
        name: {
          type: DataTypes.STRING(128),
          allowNull: false,
          validate: {
            len: {
              args: [2, 128],
              msg: "Name must be between 2 and 128 characters",
            },
            notEmpty: {
              msg: "Name is required",
            },
            is: {
              args: /^[a-zA-Z\s]+$/,
              msg: "Name can only contain letters and spaces",
            },
          },
        },

        // Authentication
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
            notEmpty: {
              msg: "Email is required",
            },
            isLowercase: true,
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
            notEmpty: {
              msg: "Password is required",
            },
          },
        },

        // Email Verification
        email_verified_at: {
          type: DataTypes.DATE,
          allowNull: true,
          comment: "Timestamp when email was verified",
        },

        // Remember Token (for "remember me" functionality)
        remember_token: {
          type: DataTypes.STRING(100),
          allowNull: true,
          comment: "Token for persistent login sessions",
        },

        // Account Status
        status: {
          type: DataTypes.ENUM("active", "inactive", "suspended", "pending"),
          defaultValue: "pending",
          validate: {
            isIn: {
              args: [["active", "inactive", "suspended", "pending"]],
              msg: "Status must be active, inactive, suspended, or pending",
            },
          },
        },

        // Timestamps
        last_login_at: {
          type: DataTypes.DATE,
          allowNull: true,
          comment: "Timestamp of last successful login",
        },

        // Optional: Additional fields
        avatar_url: {
          type: DataTypes.STRING(500),
          allowNull: true,
          validate: {
            isUrl: {
              msg: "Avatar must be a valid URL",
            },
          },
        },

        phone_number: {
          type: DataTypes.STRING(20),
          allowNull: true,
          validate: {
            is: {
              args: /^\+?[0-9\s\-\(\)]+$/,
              msg: "Please provide a valid phone number",
            },
          },
        },
      },
      {
        sequelize,
        tableName: "users",
        modelName: "user",

        // Indexes for better query performance
        indexes: [
          {
            unique: true,
            fields: ["email"],
            name: "users_email_unique",
          },
          {
            fields: ["status"],
            name: "users_status_index",
          },
          {
            fields: ["created_at"],
            name: "users_created_at_index",
          },
          {
            fields: ["email_verified_at"],
            name: "users_email_verified_index",
          },
        ],

        // Hooks for business logic
        hooks: {
          beforeValidate: (user) => {
            // Trim string fields
            if (user.name) user.name = user.name.trim();
          },

          beforeSave: async (user) => {
            // Hash password if changed
            if (user.changed("password") && user.password) {
              user.password = await bcrypt.hash(user.password, 12);
            }

            // Set email to lowercase
            if (user.changed("email") && user.email) {
              user.email = user.email.toLowerCase().trim();
            }
          },

          afterCreate: (user) => {
            console.log(`User ${user.email} created successfully`);
            // You could trigger welcome email here
          },

          afterUpdate: (user) => {
            if (user.changed("status")) {
              console.log(
                `User ${user.email} status changed to ${user.status}`
              );
            }
          },
        },

        // Default scopes
        defaultScope: {
          where: { status: "active" },
          attributes: { exclude: ["password", "remember_token"] },
        },

        // Scopes for common queries
        scopes: {
          withSensitive: {
            attributes: { include: ["password", "remember_token"] },
          },
          verified: {
            where: { email_verified_at: { [Op.ne]: null } },
          },
          unverified: {
            where: { email_verified_at: null },
          },
          withTrashed: {
            paranoid: false,
          },
        },
      }
    );
  }

  // ============ CUSTOM STATIC METHODS ============

  /**
   * Find user by email address
   */
  static async findByEmail(email, includeSensitive = false) {
    const options = {
      where: { email: email.toLowerCase().trim() },
    };

    if (includeSensitive) {
      options.attributes = { include: ["password", "remember_token"] };
    }

    return this.findOne(options);
  }

  /**
   * Verify user credentials (email + password)
   */
  static async verifyCredentials(email, password) {
    const user = await this.findByEmail(email, true); // Include password
    if (!user) return false;

    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : false;
  }

  /**
   * Mark user's email as verified
   */
  static async markEmailAsVerified(userId) {
    return this.update(
      { email_verified_at: new Date() },
      { where: { id: userId } }
    );
  }

  /**
   * Get users created in the last X days
   */
  static recent(days = 7) {
    const date = new Date();
    date.setDate(date.getDate() - days);

    return this.findAll({
      where: {
        created_at: { [DataTypes.Op.gte]: date },
      },
    });
  }

  // ============ INSTANCE METHODS ============

  /**
   * Verify password against stored hash
   */
  async verifyPassword(password) {
    return bcrypt.compare(password, this.password);
  }

  /**
   * Update last login timestamp
   */
  async markAsLoggedIn() {
    this.last_login_at = new Date();
    return this.save({ fields: ["last_login_at"] });
  }

  /**
   * Check if email is verified
   */
  isEmailVerified() {
    return !!this.email_verified_at;
  }

  /**
   * Check if user is active
   */
  isActive() {
    return this.status === "active";
  }

  /**
   * Suspend user account
   */
  async suspend(reason = null) {
    this.status = "suspended";
    // You could store suspension reason in another field
    return this.save();
  }

  /**
   * Activate user account
   */
  async activate() {
    this.status = "active";
    return this.save();
  }

  /**
   * Generate remember token
   */
  async generateRememberToken() {
    const crypto = await import("crypto");
    this.remember_token = crypto.randomBytes(32).toString("hex");
    return this.save({ fields: ["remember_token"] });
  }

  /**
   * Clear remember token
   */
  async clearRememberToken() {
    this.remember_token = null;
    return this.save({ fields: ["remember_token"] });
  }

  // ============ SERIALIZATION ============

  /**
   * Convert to JSON, excluding sensitive data
   */
  toJSON() {
    const values = super.toJSON();
    const { password, remember_token, ...publicData } = values;
    return publicData;
  }

  /**
   * Get user data including sensitive fields (for internal use)
   */
  toPrivateJSON() {
    return super.toJSON();
  }
}

export default User;
