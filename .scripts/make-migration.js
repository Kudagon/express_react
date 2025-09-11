// scripts/make-migration.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createTableTemplate, addColumnsTemplate, junctionTableTemplate } from '../database/blueprints/migrations/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeMigration(name) {
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  let migrationContent = '';
  let fileName = '';

  // Determine migration type based on name pattern
  if (name.startsWith('create_')) {
    const tableName = name.replace('create_', '').replace('_table', '');
    fileName = `${timestamp}-create-${tableName}.js`;
    migrationContent = createTableTemplate(tableName);
  } 
  else if (name.startsWith('add_') && name.includes('_to_')) {
    const match = name.match(/add_(.+)_to_(.+)/);
    if (match) {
      const columnName = match[1];
      const tableName = match[2];
      fileName = `${timestamp}-add-${columnName}-to-${tableName}.js`;
      migrationContent = addColumnsTemplate(tableName, [columnName]);
    }
  }
  else if (name.includes('_to_')) {
    // Junction table pattern: user_to_role, post_to_tag
    const tables = name.split('_to_');
    if (tables.length === 2) {
      const table1 = tables[0];
      const table2 = tables[1];
      const junctionTable = `${table1}_${table2}`;
      fileName = `${timestamp}-create-${junctionTable}.js`;
      migrationContent = junctionTableTemplate(junctionTable, table1, table2);
    }
  }
  else {
    // Default migration template
    fileName = `${timestamp}-${name}.js`;
    migrationContent = `import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface, Sequelize) {
    // Your migration code here
    console.log('Running migration: ${name}');
  },

  async down(queryInterface, Sequelize) {
    // Your rollback code here
    console.log('Reverting migration: ${name}');
  }
};
`;
  }

  const migrationsDir = path.join(__dirname, '..', 'database', 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
  }

  const filePath = path.join(migrationsDir, fileName);
  fs.writeFileSync(filePath, migrationContent);

  console.log(`✅ Created migration: ${fileName}`);
  console.log(`📁 Location: ${filePath}`);
  console.log('💡 Remember to edit the migration file before running migrate!');
}

// Run if called from command line
if (process.argv[2]) {
  makeMigration(process.argv[2]);
} else {
  console.log('Usage: npm run make:migration <migration_name>');
  console.log('Examples:');
  console.log('  npm run make:migration create_users_table');
  console.log('  npm run make:migration add_email_verified_to_users');
  console.log('  npm run make:migration user_to_role');
}

export { makeMigration };