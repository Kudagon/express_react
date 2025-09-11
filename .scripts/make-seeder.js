// scripts/make-seeder.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { basicSeederTemplate, factorySeederTemplate } from '../database/blueprints/seeders/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeSeeder(name, type = 'basic') {
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
  const tableName = name.replace('_table', '').replace('seeder', '').replace(/_/g, '');
  
  let seederContent = '';
  let fileName = '';

  if (type === 'factory') {
    fileName = `${timestamp}-${name}-factory.js`;
    seederContent = factorySeederTemplate(tableName);
  } else {
    fileName = `${timestamp}-${name}.js`;
    seederContent = basicSeederTemplate(tableName);
  }

  const seedersDir = path.join(__dirname, '..', 'database', 'seeders');
  if (!fs.existsSync(seedersDir)) {
    fs.mkdirSync(seedersDir, { recursive: true });
  }

  const filePath = path.join(seedersDir, fileName);
  fs.writeFileSync(filePath, seederContent);

  console.log(`✅ Created seeder: ${fileName}`);
  console.log(`📁 Location: ${filePath}`);
  console.log('💡 Remember to edit the seeder file before running db:seed!');
}

// Run if called from command line
if (process.argv[2]) {
  const type = process.argv[3] || 'basic';
  makeSeeder(process.argv[2], type);
} else {
  console.log('Usage: npm run make:seeder <seeder_name> [type]');
  console.log('Examples:');
  console.log('  npm run make:seeder users');
  console.log('  npm run make:seeder users factory');
  console.log('  npm run make:seeder posts');
}

export { makeSeeder };