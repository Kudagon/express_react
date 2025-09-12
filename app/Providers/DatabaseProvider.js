// app/Providers/DatabaseProvider.js
import { Provider } from './Provider.js';
import sequelize from '../../bootstrap/database.js';

export class DatabaseProvider extends Provider {
  static priority = 10;
  async register(app, container) {
    // Bind database connection as singleton
    container.singleton('Database', sequelize);
    
    // console.log('✅ Database provider registered');
  }

  async boot(app, container) {
    try {
      const db = container.resolve('Database');
      await db.authenticate();
      // console.log('✅ Database booted and connection established');
      
      // Sync models in development
      if (process.env.NODE_ENV === 'development') {
        await db.sync({ alter: true });
        // console.log('✅ Database synced');
      }
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      throw error;
    }
  }
}

export default DatabaseProvider;