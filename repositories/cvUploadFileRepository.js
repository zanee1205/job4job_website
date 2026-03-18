const CVUpLoadFile = require('../models/cvUploadFile');

const CVUpLoadFileRepository = {
  getAllFiles: async () => {
    return await CVUpLoadFile.findAll();
  },

  getFileById: async (id) => {
    return await CVUpLoadFile.findByPk(id);
  },

  getFilesByUserId: async (UserID) => {
    return await CVUpLoadFile.findAll({ where: { UserID } });
  },

  createFile: async (data) => {
    return await CVUpLoadFile.create(data);
  },

  updateFile: async (id, updatedData) => {
    const file = await CVUpLoadFile.findByPk(id);
    if (!file) return null;
    return await file.update(updatedData);
  },

  deleteFile: async (id) => {
    const file = await CVUpLoadFile.findByPk(id);
    if (!file) return null;
    return await file.destroy();
  }
};

module.exports = CVUpLoadFileRepository;