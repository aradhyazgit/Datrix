const express = require('express');
const router = express.Router();
const multer = require('multer');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    console.log('Uploading file with MIME type:', file.mimetype);
    console.log('Original filename:', file.originalname);
    
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/octet-stream',
      'application/zip' // Sometimes Excel files are detected as zip
    ];
    
    const isExcel = file.originalname.match(/\.(xlsx|xls)$/i) || 
                   allowedTypes.includes(file.mimetype);
    
    if (isExcel) {
      cb(null, true);
    } else {
      console.error('Invalid file type:', file.mimetype);
      cb(new Error('Only Excel files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// @route   POST /api/data/upload
// @desc    Upload Excel file
// @access  Private
// Test route to check if the router is working
router.get('/test', (req, res) => {
  console.log('Test route hit');
  res.json({ message: 'Data routes are working!' });
});

// File upload endpoint
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    
    // Read the Excel file
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const jsonData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    // Process the data as needed
    // Here you can save the data to MongoDB if needed

    res.status(200).json({
      message: 'File uploaded successfully',
      filename: req.file.filename,
      data: jsonData.slice(0, 5), // Return first 5 rows as sample
      totalRows: jsonData.length
    });

  } catch (error) {
    console.error('Error processing file:', error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path); // Clean up uploaded file on error
    }
    res.status(500).json({ 
      message: 'Error processing file',
      error: error.message 
    });
  }
});

// @route   GET /api/data/datasets
// @desc    Get list of available datasets
// @access  Private
router.get('/datasets', (req, res) => {
  // In a real app, you would fetch this from your database
  res.json([
    { id: '1', name: 'Sample Dataset 1', rows: 100, createdAt: new Date() },
    { id: '2', name: 'Sample Dataset 2', rows: 250, createdAt: new Date() }
  ]);
});

module.exports = router;
