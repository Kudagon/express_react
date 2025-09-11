// app/Models/Model.js
import { Model as SequelizeModel, Op } from 'sequelize';
import NotFoundException from '../Exceptions/NotFoundException.js';

export class Model extends SequelizeModel {
  static init(attributes, options = {}) {
    const defaultOptions = {
      modelName: this.name.toLowerCase(),
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      paranoid: true,
      deletedAt: 'deleted_at',
      ...options
    };

    return super.init(attributes, defaultOptions);
  }

  // ============ FIND METHODS ============
  
  static async findOrFail(id, options = {}) {
    const instance = await this.findByPk(id, options);
    if (!instance) {
      throw new NotFoundException(`${this.name} with ID ${id} not found`);
    }
    return instance;
  }

  static async firstOrFail(where = {}, options = {}) {
    const instance = await this.findOne({ where, ...options });
    if (!instance) {
      const conditions = Object.entries(where).map(([k, v]) => `${k}=${v}`).join(', ');
      throw new NotFoundException(`${this.name} with conditions (${conditions}) not found`);
    }
    return instance;
  }

  static async firstOrCreate(where, attributes = {}) {
    return this.findOrCreate({
      where,
      defaults: { ...where, ...attributes }
    });
  }

  static async updateOrCreate(where, attributes = {}) {
    const instance = await this.findOne({ where });
    if (instance) {
      return instance.update(attributes);
    }
    return this.create({ ...where, ...attributes });
  }

  // ============ SCOPE METHODS ============
  
  static scope(conditions) {
    return this.findAll({ where: conditions });
  }

  static where(column, value) {
    return this.findAll({ where: { [column]: value } });
  }

  static whereIn(column, values) {
    return this.findAll({ where: { [column]: { [Op.in]: values } } });
  }

  static whereNull(column) {
    return this.findAll({ where: { [column]: null } });
  }

  static whereNotNull(column) {
    return this.findAll({ where: { [column]: { [Op.ne]: null } } });
  }

  // ============ COLLECTION METHODS ============
  
  static async all(columns = ['*']) {
    return this.findAll({ attributes: columns });
  }

  static async pluck(column, key = null) {
    const instances = await this.findAll({
      attributes: key ? [column, key] : [column]
    });
    
    if (key) {
      const result = {};
      instances.forEach(instance => {
        result[instance[key]] = instance[column];
      });
      return result;
    }
    
    return instances.map(instance => instance[column]);
  }

  static async count(where = {}) {
    return this.count({ where });
  }

  static async exists(where = {}) {
    const count = await this.count({ where });
    return count > 0;
  }

  static async doesntExist(where = {}) {
    return !(await this.exists(where));
  }

  // ============ PAGINATION ============
  
  static async paginate(page = 1, perPage = 15, options = {}) {
    const offset = (page - 1) * perPage;
    const { rows, count } = await this.findAndCountAll({
      ...options,
      limit: perPage,
      offset,
      distinct: true
    });

    return {
      data: rows,
      meta: {
        current_page: page,
        per_page: perPage,
        total: count,
        total_pages: Math.ceil(count / perPage),
        from: offset + 1,
        to: Math.min(offset + perPage, count),
        has_more: page < Math.ceil(count / perPage),
        has_prev: page > 1
      }
    };
  }

  static async simplePaginate(page = 1, perPage = 15, options = {}) {
    const result = await this.paginate(page, perPage, options);
    return {
      data: result.data,
      next_page: result.meta.has_more ? page + 1 : null,
      prev_page: result.meta.has_prev ? page - 1 : null
    };
  }

  // ============ RELATIONSHIP SHORTCUTS ============
  
  static with(relations, options = {}) {
    const include = Array.isArray(relations) ? relations : [relations];
    return this.findAll({ ...options, include });
  }

  static has(relation, operator = '>=', count = 1) {
    return this.findAll({
      include: [{
        association: relation,
        required: true,
        duplicating: false
      }],
      having: SequelizeModel.sequelize.literal(`COUNT(${relation}.id) ${operator} ${count}`)
    });
  }

  // ============ BULK OPERATIONS ============
  
  static async bulkCreateOrUpdate(items, updateOnDuplicate = []) {
    return this.bulkCreate(items, {
      updateOnDuplicate: updateOnDuplicate.length ? updateOnDuplicate : undefined,
      validate: true
    });
  }

  static async chunk(size, callback, options = {}) {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const result = await this.paginate(page, size, options);
      await callback(result.data, page);
      
      hasMore = result.meta.has_more;
      page++;
    }
  }

  static async each(callback, options = {}) {
    return this.chunk(100, async (items) => {
      for (const item of items) {
        await callback(item);
      }
    }, options);
  }

  // ============ SOFT DELETE METHODS ============
  
  static withTrashed() {
    return this.unscoped();
  }

  static onlyTrashed() {
    return this.unscoped().findAll({ where: { deleted_at: { [Op.ne]: null } } });
  }

  static async restoreTrashed(where = {}) {
    return this.unscoped().update(
      { deleted_at: null },
      { where: { ...where, deleted_at: { [Op.ne]: null } } }
    );
  }

  static forceDelete(where = {}) {
    return this.destroy({
      where,
      force: true // Permanent delete
    });
  }

  // ============ INSTANCE METHODS ============
  
  async fresh() {
    return this.constructor.findByPk(this.id);
  }

  async refresh() {
    return this.reload();
  }

  async replicate(overrides = {}) {
    const values = this.get();
    delete values.id;
    delete values.created_at;
    delete values.updated_at;
    delete values.deleted_at;
    
    return this.constructor.create({ ...values, ...overrides });
  }

  is(model) {
    if (!model) return false;
    return this.id === model.id && this.constructor.name === model.constructor.name;
  }

  isNot(model) {
    return !this.is(model);
  }

  async touch() {
    this.updated_at = new Date();
    return this.save();
  }

  // ============ ATTRIBUTE METHODS ============
  
  getDirty() {
    return this.changed();
  }

  isDirty(attributes = null) {
    const changed = this.changed();
    if (!attributes) return changed.length > 0;
    
    const attrs = Array.isArray(attributes) ? attributes : [attributes];
    return attrs.some(attr => changed.includes(attr));
  }

  isClean(attributes = null) {
    return !this.isDirty(attributes);
  }

  fill(attributes) {
    return this.set(attributes);
  }

  // ============ SERIALIZATION ============
  
  toJSON() {
    const values = super.toJSON ? super.toJSON() : { ...this.get() };
    
    // Remove sensitive and internal fields
    const { password, deleted_at, remember_token, ...safeValues } = values;
    
    // Convert dates to ISO string for consistency
    Object.keys(safeValues).forEach(key => {
      if (safeValues[key] instanceof Date) {
        safeValues[key] = safeValues[key].toISOString();
      }
    });

    return safeValues;
  }

  toObject() {
    return this.get({ plain: true });
  }

  // ============ STATIC PROPERTIES ============
  
  static get query() {
    return this;
  }

  static get table() {
    return this.tableName;
  }

  // ============ MACRO SUPPORT ============
  
  static macros = new Map();

  static macro(name, fn) {
    this.macros.set(name, fn);
  }

  static hasMacro(name) {
    return this.macros.has(name);
  }

  static __call(name, ...args) {
    if (this.hasMacro(name)) {
      return this.macros.get(name).call(this, ...args);
    }
    throw new Error(`Method ${name} not found on ${this.name}`);
  }
}

// Add macro support to instances
Model.prototype.macro = function(name, ...args) {
  if (this.constructor.hasMacro(name)) {
    return this.constructor.macros.get(name).call(this, ...args);
  }
  throw new Error(`Method ${name} not found on ${this.constructor.name} instance`);
};

export default Model;