// database/blueprints/seeders/basic-seeder.js
export const basicSeederTemplate = (tableName) => `export default {
  async up(queryInterface, Sequelize) {
    console.log('Seeding ${tableName}...');
    
    await queryInterface.bulkInsert('${tableName}', [
      {
        // Add your seed data here
        name: 'Example User',
        email: 'user@example.com',
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        name: 'Another User',
        email: 'another@example.com',
        created_at: new Date(),
        updated_at: new Date()
      }
    ], {});
    
    console.log('✅ ${tableName} seeded successfully');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('${tableName}', null, {});
    console.log('✅ ${tableName} seeds removed');
  }
};
`;