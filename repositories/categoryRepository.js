const Category = require('../models/category');
const Job = require('../models/job');

const CategoryRepository = {
  getAllCategories: async () => {
    return await Category.findAll({
      include: [{
        model: Job,
        attributes: ['ID', 'Status', 'Status2']
      }],
    });
  },

  getCategoryById: async (id) => {
    return await Category.findByPk(id);
  },

  createCategory: async (data) => {
    return await Category.create(data);
  },

  updateCategory: async (id, updatedData) => {
    const category = await Category.findByPk(id);
    if (!category) return null;
    return await category.update(updatedData);
  },

  deleteCategory: async (id) => {
    const category = await Category.findByPk(id);
    if (!category) return null;
    return await category.destroy();
  }
};

module.exports = CategoryRepository;
