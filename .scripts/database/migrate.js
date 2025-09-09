// .scripts/database/migrate.js
import { execSync } from 'child_process';

export default function runMigrations() {
  try {
    console.log('🔄 Running database migrations...');
    execSync('npx sequelize db:migrate', { stdio: 'inherit' });
    console.log('✅ Database migrations completed');
  } catch (error) {
    console.error('❌ Database migration failed:', error.message);
  }
}