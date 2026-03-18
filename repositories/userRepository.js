const User = require('../models/user');

const UserRepository = {
  // Lấy tất cả người dùng
  getAllUsers: async () => {
    return await User.findAll();
  },

  // Tìm người dùng theo ID
  getUserById: async (id) => {
    return await User.findByPk(id);
  },

  getUserByEmail: async (email) => {
    return await User.findOne({ where: { email } });
  },
  // Tìm người dùng theo username
  getUserByUsername: async (username) => {
    return await User.findOne({ where: { username } });
  },

  getUserByUseremail: async (email) => {
    return await User.findOne({ where: { email } });
  },

  // Tạo người dùng mới
  createUser: async (userData) => {
    return await User.create(userData);
  },

  // Cập nhật người dùng
  updateUser: async (id, updatedData) => {
    const [affectedRows] = await User.update(updatedData, { where: { Id: id } });
    return affectedRows; // số dòng bị ảnh hưởng
  },

  // Xóa người dùng
  deleteUser: async (id) => {
    return await User.destroy({ where: { Id: id } });
  },

  updateUserStatus: async (userId, newStatus) => {
    try {
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error('Người dùng không tồn tại');
      }

      user.status = newStatus;
      await user.save();
      return user;
    } catch (error) {
      throw error;
    }
  },
};

module.exports = UserRepository;
