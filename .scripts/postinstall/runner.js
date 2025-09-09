// .scripts/postinstall/runner.js
import { runScripts } from '../index.js';

async function main() {
  console.log('🎯 Running post-installation scripts...');
  await runScripts('postinstall');
  console.log('\n🎉 Post-installation completed!');
}

main().catch(console.error);