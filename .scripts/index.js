// .scripts/index.js
import fs from 'fs';
import path from 'path';

export async function runScripts(category) {
  const scriptsDir = path.join(process.cwd(), '.scripts', category);
  
  if (!fs.existsSync(scriptsDir)) {
    console.log(`❌ Script category "${category}" not found`);
    return;
  }

  const files = fs.readdirSync(scriptsDir)
    .filter(file => file.endsWith('.js') && file !== 'index.js')
    .sort();

  if (files.length === 0) {
    console.log(`✅ No scripts found in "${category}" category`);
    return;
  }

  console.log(`🚀 Running ${category} scripts...`);
  
  for (const file of files) {
    try {
      const scriptPath = path.join(scriptsDir, file);
      const script = await import(scriptPath);
      
      if (typeof script.default === 'function') {
        console.log(`\n📦 Running: ${file}`);
        await script.default();
        console.log(`✅ Completed: ${file}`);
      }
    } catch (error) {
      console.error(`❌ Error running ${file}:`, error.message);
    }
  }
}