// database/blueprints/migrations/add-columns.js
export const addColumnsTemplate = (tableName, columns = ['new_column']) => `import { DataTypes } from 'sequelize';

export default {
  async up(queryInterface, Sequelize) {
    // Add new columns
    ${columns.map(col => `
    await queryInterface.addColumn('${tableName}', '${col}', {
      type: DataTypes.STRING,
      allowNull: true,
      // defaultValue: 'default_value'
    });`).join('\n')}
    
    console.log('✅ Added columns to ${tableName} table');
  },

  async down(queryInterface, Sequelize) {
    // Remove columns
    ${columns.map(col => `
    await queryInterface.removeColumn('${tableName}', '${col}');`).join('\n')}
    
    console.log('✅ Removed columns from ${tableName} table');
  }
};
`;