// bootstrap/database.js
import { Sequelize } from 'sequelize';
import databaseConfig from '../config/database.js';

const env = process.env.NODE_ENV || 'development';
const config = databaseConfig[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    logging: config.logging,
    timezone: config.timezone,
    dialectOptions: config.dialectOptions,
    define: {
      underscored: true,
      paranoid: true,
      deletedAt: 'deleted_at'
    }
  }
);

export default sequelize;