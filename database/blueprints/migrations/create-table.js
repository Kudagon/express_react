// database/blueprints/migrations/create-table.js
export const createTableTemplate = (tableName) => `import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('${tableName}', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      
      // Add your columns here
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add indexes
    await queryInterface.addIndex('${tableName}', ['email'], {
      name: '${tableName}_email_unique',
      unique: true
    });
    
    await queryInterface.addIndex('${tableName}', ['created_at'], {
      name: '${tableName}_created_at_index'
    });
    
    console.log('✅ ${tableName} table created');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('${tableName}');
    console.log('✅ ${tableName} table dropped');
  }
};
`;