const Employer = require('../models/employer');

const EmployerRepository = {
  // Lấy tất cả nhà tuyển dụng
  getAllEmployers: async () => {
    return await Employer.findAll();
  },

  // Tìm nhà tuyển dụng theo ID
  getEmployerById: async (id) => {
    return await Employer.findByPk(id);
  },

  // Tạo nhà tuyển dụng mới
  createEmployer: async (employerData) => {
    return await Employer.create(employerData);
  },

  // Cập nhật nhà tuyển dụng
  updateEmployer: async (id, updatedData) => {
    const employer = await Employer.findByPk(id);
    if (!employer) return null;
    return await employer.update(updatedData);
  },

  // Xóa nhà tuyển dụng
  deleteEmployer: async (id) => {
    const employer = await Employer.findByPk(id);
    if (!employer) return null;
    return await employer.destroy();
  },

  // Tìm nhà tuyển dụng theo UserID
  getEmployerByUserId: async (userId) => {
    return await Employer.findOne({ where: { userId } });
  },
};

module.exports = EmployerRepository;
