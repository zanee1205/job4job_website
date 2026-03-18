const CategoryService = require('../services/categoryService');
const JobService = require('../services/jobService');

const CategoryController = {
  getAllCategories: async (req, res) => {
    try {
      const categories = await CategoryService.getAllCategories();
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh mục', error: error.message });
    }
  },

  getCategoryById: async (req, res) => {
    try {
      const { id } = req.params;
      const category = await CategoryService.getCategoryById(id);
      if (!category) {
        return res.status(404).json({ message: 'Không tìm thấy danh mục' });
      }
      res.status(200).json(category);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh mục theo ID', error: error.message });
    }
  },

  createCategory: async (req, res) => {
    try {
      const { name } = req.body;

      // Kiểm tra hợp lệ trước khi gọi service
      if (!name || name.trim() === '') {
        return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống.' });
      }

      const newCategory = await CategoryService.createCategory({ Name: name });
      res.status(201).json({ success: true, data: newCategory });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi khi tạo danh mục', error: error.message });
    }
  },

  updateCategory: async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;

      // Kiểm tra dữ liệu đầu vào
      if (!name || name.trim() === '') {
        return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống.' });
      }

      const updatedCategory = await CategoryService.updateCategory(id, { Name: name });

      if (!updatedCategory) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục để cập nhật' });
      }

      res.status(200).json({ success: true, data: updatedCategory });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi khi cập nhật danh mục', error: error.message });
    }
  },


  deleteCategory: async (req, res) => {
    try {
      const { id } = req.params;

      // Kiểm tra xem có job nào thuộc category này không
      const jobsInCategory = await JobService.getAllJobsInCategory(id);

      if (jobsInCategory != null) {
        return res.status(400).json({
          success: false,
          message: 'Không thể xóa danh mục vì đang có công việc thuộc danh mục này.'
        });
      }

      const deleted = await CategoryService.deleteCategory(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục để xóa' });
      }

      res.status(200).json({ success: true, message: 'Xóa danh mục thành công' });
    } catch (error) {
      res.status(500).json({ success: false, message: 'Lỗi khi xóa danh mục', error: error.message });
    }
  }

};

module.exports = CategoryController;
