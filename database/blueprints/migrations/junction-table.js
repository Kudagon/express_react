// database/blueprints/migrations/junction-table.js
export const junctionTableTemplate = (tableName, table1, table2) => `import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('${tableName}', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      ${table1}_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: '${table1}s',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      ${table2}_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: '${table2}s',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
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

    // Composite unique index
    await queryInterface.addIndex('${tableName}', ['${table1}_id', '${table2}_id'], {
      name: '${tableName}_unique_pair',
      unique: true
    });
    
    console.log('✅ ${tableName} junction table created');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('${tableName}');
    console.log('✅ ${tableName} junction table dropped');
  }
};
`;