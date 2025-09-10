const { Resume, Review ,User} = require('../models');
const {resumeUpload} = require('../utils/upload');
const sequelize = require('../config/db');

exports.uploadResume = [
  resumeUpload.single('resume'), // Changed to resumeUpload
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }
      
      const resume = await Resume.create({
        userId: req.user.id,
        fileUrl: `/uploads/resumes/${req.file.filename}`, // Updated path
        fileName: req.file.originalname
      });
      
      res.status(201).json(resume);
    } catch (error) {
      console.error('Error uploading resume:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
];

exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.findAll({
      where: { userId: req.user.id },
      include: [Review]
    });
    res.send(resumes);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

// Get single resume by ID
exports.getResumeById = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;
    
    const resume = await Resume.findByPk(resumeId, {
      include: [
        {
          model: Review,
          include: [
            {
              model: User,
              as: 'Reviewer',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ]
    });
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    // Only allow owner or admin to access
    if (resume.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    res.json(resume);
  } catch (error) {
    console.error('Error fetching resume:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update resume status or metadata
exports.updateResume = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;
    const { status } = req.body;
    
    const resume = await Resume.findByPk(resumeId);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    // Only allow owner or admin to update
    if (resume.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    // Update allowed fields
    if (status && ['pending', 'reviewed'].includes(status)) {
      resume.status = status;
    }
    
    await resume.save();
    
    res.json(resume);
  } catch (error) {
    console.error('Error updating resume:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete resume
exports.deleteResume = async (req, res) => {
  try {
    const resumeId = req.params.id;
    const userId = req.user.id;
    
    const resume = await Resume.findByPk(resumeId);
    
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    
    // Only allow owner or admin to delete
    if (resume.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await resume.destroy();
    
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get resume statistics for dashboard
exports.getResumeStats = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const stats = await Resume.findAll({
      where: { userId },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status']
    });
    
    const totalResumes = await Resume.count({ where: { userId } });
    const pendingResumes = await Resume.count({ 
      where: { userId, status: 'pending' } 
    });
    const reviewedResumes = await Resume.count({ 
      where: { userId, status: 'reviewed' } 
    });
    
    res.json({
      total: totalResumes,
      pending: pendingResumes,
      reviewed: reviewedResumes,
      byStatus: stats
    });
  } catch (error) {
    console.error('Error fetching resume stats:', error);
    res.status(500).json({ error: 'Server error' });
  }
};