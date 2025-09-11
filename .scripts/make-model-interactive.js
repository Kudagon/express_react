// scripts/make-model-interactive.js
import readline from 'readline';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function makeModelInteractive() {
  console.log('🎯 Laravel-style Model Generator');
  console.log('================================');
  
  const modelName = await askQuestion('Model name (e.g., User): ');
  const tableName = await askQuestion(`Table name [${modelName.toLowerCase()}s]: `) || `${modelName.toLowerCase()}s`;
  
  console.log('\n💡 Add attributes (format: name:type, press enter when done):');
  console.log('   Types: string, text, integer, boolean, date, json');
  console.log('   Example: name:string email:string password:string');
  
  const attributesInput = await askQuestion('Attributes: ');
  const attributes = attributesInput.split(' ').filter(attr => attr.includes(':'));
  
  // Generate model
  generateModel(modelName, tableName, attributes);
  
  rl.close();
}

function generateModel(modelName, tableName, attributes) {
  const modelsDir = path.join(__dirname, '..', 'app', 'Models');
  const modelFileName = `${modelName}.js`;
  
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }
  
  const modelContent = `import { DataTypes } from 'sequelize';
import { Model } from './Model.js';

export class ${modelName} extends Model {
  static init(sequelize) {
    return super.init({
      ${generateAttributes(attributes)}
    }, {
      sequelize,
      tableName: '${tableName}',
      modelName: '${modelName.toLowerCase()}',
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      paranoid: true,
      deletedAt: 'deleted_at'
    });
  }

  // Add your model methods here
  static associate(models) {
    // Define associations here
    // this.hasMany(models.Post, { foreignKey: 'user_id', as: 'posts' });
  }
}

export default ${modelName};
`;

  const modelPath = path.join(modelsDir, modelFileName);
  fs.writeFileSync(modelPath, modelContent);
  
  console.log(`\n✅ Created model: ${modelName}`);
  console.log(`📁 Location: ${modelPath}`);
}

function generateAttributes(attributes) {
  return attributes.map(attr => {
    const [name, type] = attr.split(':');
    let dataType = 'DataTypes.STRING';
    let allowNull = 'true';
    
    switch (type) {
      case 'string':
        dataType = 'DataTypes.STRING';
        allowNull = 'false';
        break;
      case 'text':
        dataType = 'DataTypes.TEXT';
        break;
      case 'integer':
        dataType = 'DataTypes.INTEGER';
        break;
      case 'boolean':
        dataType = 'DataTypes.BOOLEAN';
        break;
      case 'date':
        dataType = 'DataTypes.DATE';
        break;
      case 'json':
        dataType = 'DataTypes.JSON';
        break;
    }
    
    return `${name}: {
  type: ${dataType},
  allowNull: ${allowNull}
}`;
  }).join(',\n      ');
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

// Run interactive generator
makeModelInteractive();