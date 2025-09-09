// app/Providers/ModelProvider.js
import { Provider } from './Provider.js';
import fs from 'fs';
import path from 'path';

export class ModelProvider extends Provider {
  async register(app, container) {
    const modelsDir = path.resolve('./app/Models');
    const models = {};
    
    if (fs.existsSync(modelsDir)) {
      const files = fs.readdirSync(modelsDir).filter(f => f.endsWith('.js') && f !== 'Model.js');
      
      for (const file of files) {
        try {
          const modelModule = await import(path.join(modelsDir, file));
          const ModelClass = modelModule.default || modelModule;
          const modelName = file.replace('.js', '');
          
          // Store model class for later initialization
          models[modelName] = ModelClass;
          container.bind(`Model.${modelName}`, ModelClass);
          
        } catch (error) {
          console.error(`❌ Failed to load model ${file}:`, error);
        }
      }
    }
    
    // Store models for boot phase
    container.instance('_models', models);
    console.log('✅ Model provider registered');
  }

  async boot(app, container) {
    const db = container.resolve('Database');
    const models = container.resolve('_models');
    
    // Initialize all models with sequelize instance
    Object.values(models).forEach(ModelClass => {
      if (typeof ModelClass.initModel === 'function') {
        ModelClass.initModel(db);
      }
    });
    
    console.log('✅ All models initialized');
  }
}

export default ModelProvider;