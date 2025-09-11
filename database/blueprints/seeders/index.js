// database/blueprints/seeders/index.js
import { basicSeederTemplate } from './basic-seeder.js';
import { factorySeederTemplate } from './factory-seeder.js';

export {
  basicSeederTemplate,
  factorySeederTemplate
};

// Default export for easy importing
export default {
  basic: basicSeederTemplate,
  factory: factorySeederTemplate
};