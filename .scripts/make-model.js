// scripts/make-model.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function makeModel(name, attributes = []) {
  const modelName = name.charAt(0).toUpperCase() + name.slice(1);
  const modelFileName = `${modelName}.js`;

  const modelsDir = path.join(__dirname, "..", "app", "Models");

  // Create models directory if it doesn't exist
  if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir, { recursive: true });
  }

  // Create model file
  const modelContent = generateModelContent(modelName, attributes);
  const modelPath = path.join(modelsDir, modelFileName);
  fs.writeFileSync(modelPath, modelContent);

  console.log(`✅ Created model: ${modelName}`);
  console.log(`📁 Location: ${modelPath}`);
}

function generateModelContent(modelName, attributes) {
  const attributeDefinitions = [];

  attributes.forEach((attr) => {
    const [name, type] = attr.split(":");
    let dataType = "DataTypes.STRING";

    switch (type) {
      case "string":
        dataType = "DataTypes.STRING";
        break;
      case "text":
        dataType = "DataTypes.TEXT";
        break;
      case "integer":
        dataType = "DataTypes.INTEGER";
        break;
      case "boolean":
        dataType = "DataTypes.BOOLEAN";
        break;
      case "date":
        dataType = "DataTypes.DATE";
        break;
      case "json":
        dataType = "DataTypes.JSON";
        break;
      default:
        dataType = "DataTypes.STRING";
    }

    attributeDefinitions.push(`${name}: {
  type: ${dataType},
  allowNull: ${type === "string" ? "false" : "true"}
},`);
  });

  return `import { DataTypes } from 'sequelize';
import { Model } from './Model.js';

export class ${modelName} extends Model {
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
    return super.init({
    // Primary Key
            id: {
              type: DataTypes.INTEGER,
              primaryKey: true,
              autoIncrement: true,
              comment: "Primary identifier for the user",
            },
      ${attributeDefinitions.join("\n      ")}
    }, {
      sequelize,
      tableName: '${modelName.toLowerCase()}s',
      modelName: '${modelName.toLowerCase()}',
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      paranoid: true,
      deletedAt: 'deleted_at'
    });
  }
}

export default ${modelName};
`;
}

// Run if called from command line
if (process.argv[2]) {
  const modelName = process.argv[2];
  const attributes = process.argv.slice(3);
  makeModel(modelName, attributes);
} else {
  console.log("Usage: npm run make:model <ModelName> [attributes]");
  console.log("Examples:");
  console.log(
    "  npm run make:model User name:string email:string password:string"
  );
  console.log(
    "  npm run make:model Post title:string content:text user_id:integer"
  );
}
