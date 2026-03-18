const e = require('express');
const CVUpLoadFileService = require('../services/cvUploadFileService');

const CVUpLoadFileController = {
    getAllFiles: async (req, res) => {
        try {
        const files = await CVUpLoadFileService.getAllFiles();
        res.status(200).json(files);
        } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve files' });
        }
    },
    
    getFileById: async (req, res) => {
        const { id } = req.params;
        try {
        const file = await CVUpLoadFileService.getFileById(id);
        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }
        res.status(200).json(file);
        } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve file' });
        }
    },
    
    getFilesByUserId: async (req, res) => {
        const  UserID  = req.session.user.id;
        
        try {
        const files = await CVUpLoadFileService.getFilesByUserId(UserID);
        res.status(200).json(files);
        } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve files for user'});
        }
    },
    
    createFile: async (req, res) => {
        try {
        const fileData = req.body;
        fileData.FilePath = "/uploads/cv/" + req.file.filename;
        fileData.UserID = req.session.user.id;
        const newFile = await CVUpLoadFileService.createFile(fileData);
        res.status(201).json(newFile);
        } catch (error) {
        res.status(500).json({ error: 'Failed to create file' });
        }
    },
    
    updateFile: async (req, res) => {
        const { id } = req.params;
        const updatedData = req.body;
        try {
        const updatedFile = await CVUpLoadFileService.updateFile(id, updatedData);
        if (!updatedFile) {
            return res.status(404).json({ error: 'File not found' });
        }
        res.status(200).json(updatedFile);
        } catch (error) {
        res.status(500).json({ error: 'Failed to update file' });
        }
    },
    
    deleteFile: async (req, res) => {
        const { id } = req.params;
        try {
        const deletedFile = await CVUpLoadFileService.deleteFile(id);
        if (!deletedFile) {
            return res.status(404).json({ error: 'File not found' });
        }
        res.status(204).send();
        } catch (error) {
        res.status(500).json({ error: 'Failed to delete file' });
        }
    }
};

module.exports = CVUpLoadFileController;