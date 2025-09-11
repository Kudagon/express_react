// database/blueprints/seeders/factory-seeder.js
export const factorySeederTemplate = (tableName) => `import { faker } from '@faker-js/faker';

export default {
  async up(queryInterface, Sequelize) {
    console.log('Seeding ${tableName} with fake data...');
    
    const items = [];
    const count = 10; // Number of records to create
    
    for (let i = 0; i < count; i++) {
      items.push({
        // Customize with your table fields
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        created_at: faker.date.past(),
        updated_at: faker.date.recent()
      });
    }
    
    await queryInterface.bulkInsert('${tableName}', items, {});
    
    console.log('✅ Seeded ${items.length} ${tableName} records');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('${tableName}', null, {});
    console.log('✅ ${tableName} seeds removed');
  }
};
`;