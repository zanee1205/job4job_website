const UserRepository = require('../repositories/userRepository');

const UserService = {
  // Lấy tất cả user
  getAllUsers: async () => {
    return await UserRepository.getAllUsers();
  },

  // Lấy user theo ID
  getUserById: async (id) => {
    const user = await UserRepository.getUserById(id);
    if (!user) {
      throw new Error(`User with ID ${id} not found.`);
    }
    return user;
  },

  // Lấy user theo email
  getUserByEmail: async (email, password) => {
    const user = await UserRepository.getUserByEmail(email);
    if (!user) {
      throw new Error(`User with email ${email} not found.`);
    }
    return user;
  },


  // Tạo user mới
  createUser: async (data) => {
    // Kiểm tra xem email hoặc username đã tồn tại chưa
    const existingUseremail = await UserRepository.getUserByUseremail(data.email);
    if (existingUseremail) {
      throw new Error(`Email '${data.email}' already exists.`);
    }

    const existingUser = await UserRepository.getUserByUsername(data.username);
    if (existingUser) {
      throw new Error(`Username '${data.username}' already exists.`);
    }

    return await UserRepository.createUser(data);
  },

  // Cập nhật user
  updateUser: async (id, updatedData) => {
    const user = await UserRepository.getUserById(id);
    if (!user) {
      throw new Error(`User with ID ${id} not found.`);
    }

    await UserRepository.updateUser(id, updatedData);
    return await UserRepository.getUserById(id);
  },

  // Xóa user
  deleteUser: async (id) => {
    const user = await UserRepository.getUserById(id);
    if (!user) {
      throw new Error(`User with ID ${id} not found.`);
    }

    await UserRepository.deleteUser(id);
    return { message: `User with ID ${id} has been deleted.` };
  },

  updateUserStatus: async (userId, newStatus) => {
    return await UserRepository.updateUserStatus(userId, newStatus);
  },
};

module.exports = UserService;
