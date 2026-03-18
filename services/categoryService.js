const CategoryRepository = require('../repositories/categoryRepository');

const CategoryService = {
  getAllCategories: async () => {
    return await CategoryRepository.getAllCategories();
  },

  getCategoryById: async (id) => {
    return await CategoryRepository.getCategoryById(id);
  },

  createCategory: async (data) => {
    return await CategoryRepository.createCategory(data);
  },

  updateCategory: async (id, updatedData) => {
    return await CategoryRepository.updateCategory(id, updatedData);
  },

  deleteCategory: async (id) => {
    return await CategoryRepository.deleteCategory(id);
  }
};

module.exports = CategoryService;
