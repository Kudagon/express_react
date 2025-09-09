// app/Models/Model.js
import { Model as SequelizeModel } from 'sequelize';
import { Injectable } from '../Decorators/index.js';

@Injectable()
export class Model extends SequelizeModel {
  static init(attributes, options = {}) {
    super.init(attributes, {
      modelName: this.name.toLowerCase(),
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      ...options
    });
  }

  static async findOrFail(id, options = {}) {
    const instance = await this.findByPk(id, options);
    if (!instance) {
      throw new Error(`${this.name} not found`);
    }
    return instance;
  }

  static async firstOrCreate(where, attributes = {}) {
    const [instance, created] = await this.findOrCreate({
      where,
      defaults: attributes
    });
    return { instance, created };
  }

  toJSON() {
    const values = { ...this.get() };
    delete values.deleted_at;
    return values;
  }
}

export default Model;