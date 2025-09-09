// bootstrap/providers.js
import fs from 'fs';
import path from 'path';
import ProviderException from '../app/Exceptions/ProviderException.js'; // create a custom exception

export default async function registerProviders(app) {
  const providersDir = path.resolve('./app/Providers');
  if (!fs.existsSync(providersDir)) return;

  const files = fs.readdirSync(providersDir).filter(f => f.endsWith('.js'));
  const providers = [];

  // 1️⃣ Load all providers
  for (const file of files) {
    try {
      const providerModule = await import(path.join(providersDir, file));
      providers.push(providerModule.default || providerModule);
    } catch (err) {
      throw new ProviderException(`Failed to load provider "${file}": ${err.message}`);
    }
  }

  // 2️⃣ Run all register() methods
  for (const provider of providers) {
    if (provider.register) {
      try {
        await provider.register(app);
      } catch (err) {
        throw new ProviderException(`Failed to register provider "${provider.constructor.name || 'Anonymous'}": ${err.message}`);
      }
    }
  }

  // 3️⃣ Run all boot() methods
  for (const provider of providers) {
    if (provider.boot) {
      try {
        await provider.boot(app);
      } catch (err) {
        throw new ProviderException(`Failed to boot provider "${provider.constructor.name || 'Anonymous'}": ${err.message}`);
      }
    }
  }
}
