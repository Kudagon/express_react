// app/Models/User.js
import { DataTypes } from 'sequelize';
import { Model } from './Model.js';
import { Injectable, Inject } from '../Decorators/index.js';

@Injectable()
export class User extends Model {
  static associate(models) {
    // Define associations here
  }

  static initModel(sequelize) {
    User.init({
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true
        }
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email_verified_at: {
        type: DataTypes.DATE,
        allowNull: true
      },
      remember_token: {
        type: DataTypes.STRING,
        allowNull: true
      }
    }, {
      sequelize,
      tableName: 'users',
      paranoid: true,
      deletedAt: 'deleted_at'
    });
  }
}

export default User;