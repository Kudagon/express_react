// .scripts/postinstall/setup-dirs.js
import { createDirectory } from '../utils/helpers.js';

export default function setupDirectories() {
  const directories = [
    'storage/logs',
    'storage/uploads',
    'storage/tmp',
    'public/uploads'
  ];

  directories.forEach(dir => {
    createDirectory(dir);
    console.log(`✅ Created/verified directory: ${dir}`);
  });
}