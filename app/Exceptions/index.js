import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const exceptions = {};

const files = fs.readdirSync(__dirname);

for (const file of files) {
  if (file.endsWith('.js') && file !== 'index.js') {
    const module = await import(path.join(__dirname, file));
    const ExceptionClass = module.default;

    if (ExceptionClass) {
      exceptions[ExceptionClass.name] = ExceptionClass;
    }
  }
}

export default exceptions;
