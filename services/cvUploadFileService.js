const CVUpLoadFileRepository = require('../repositories/cvUploadFileRepository');

const CVUpLoadFileService = {
    getAllFiles: async () => {
        return await CVUpLoadFileRepository.getAllFiles();
    },

    getFileById: async (id) => {
        return await CVUpLoadFileRepository.getFileById(id);
    },

    getFilesByUserId: async (UserID) => {
    return await CVUpLoadFileRepository.getFilesByUserId(UserID);
    },
    createFile: async (data) => {
    return await CVUpLoadFileRepository.createFile(data);
    }, 
    updateFile: async (id, updatedData) => {
        return await CVUpLoadFileRepository.updateFile(id, updatedData);
    },
    deleteFile: async (id) => {
        return await CVUpLoadFileRepository.deleteFile(id);
    }
};

module.exports = CVUpLoadFileService;