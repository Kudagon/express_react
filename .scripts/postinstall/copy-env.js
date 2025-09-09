// .scripts/postinstall/copy-env.js
import { fileExists, copyFile } from '../utils/helpers.js';

export default function copyEnv() {
  try {
    if (!fileExists('.env.example')) {
      console.log('⚠️  .env.example file not found - skipping');
      return;
    }

    if (fileExists('.env')) {
      console.log('✅ .env file already exists');
      return;
    }

    copyFile('.env.example', '.env');
    console.log('✅ .env file created from .env.example');
    
  } catch (error) {
    console.error('❌ Error creating .env file:', error.message);
  }
}