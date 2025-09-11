// database/blueprints/migrations/index.js
import { createTableTemplate } from './create-table.js';
import { addColumnsTemplate } from './add-columns.js';
import { junctionTableTemplate } from './junction-table.js';

export {
  createTableTemplate,
  addColumnsTemplate,
  junctionTableTemplate
};

// Default export for easy importing
export default {
  createTable: createTableTemplate,
  addColumns: addColumnsTemplate,
  junctionTable: junctionTableTemplate
};