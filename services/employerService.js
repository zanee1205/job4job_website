const EmployerRepository = require('../repositories/employerRepository');

const EmployerService = {
  getAllEmployers: async () => {
    return await EmployerRepository.getAllEmployers();
  },

  getEmployerById: async (id) => {
    return await EmployerRepository.getEmployerById(id);
  },

  createEmployer: async (employerData) => {
    return await EmployerRepository.createEmployer(employerData);
  },

  updateEmployer: async (id, updatedData) => {
    return await EmployerRepository.updateEmployer(id, updatedData);
  },

  deleteEmployer: async (id) => {
    return await EmployerRepository.deleteEmployer(id);
  },
  
  getEmployerByUserId: async (userId) => {
    return await EmployerRepository.getEmployerByUserId(userId);
  }
};

module.exports = EmployerService;
