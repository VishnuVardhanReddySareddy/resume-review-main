const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directories if they don't exist
const uploadsDir = 'uploads';
const resumesDir = 'uploads/resumes';
const materialsDir = 'uploads/materials';

[uploadsDir, resumesDir, materialsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configuration for resume uploads
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, resumesDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const resumeFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.pdf', '.doc', '.docx'].includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and Word documents are allowed for resumes'), false);
  }
};

// Configuration for material uploads
const materialStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, materialsDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const materialFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.txt', '.zip'].includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only documents, presentations, and text files are allowed for materials'), false);
  }
};

// Create multer instances
const resumeUpload = multer({ 
  storage: resumeStorage,
  fileFilter: resumeFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

const materialUpload = multer({ 
  storage: materialStorage,
  fileFilter: materialFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Error handling middleware for multer
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large' });
    }
  }
  if (err.message.includes('allowed')) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
};

module.exports = {
  resumeUpload,
  materialUpload,
  handleUploadError
};