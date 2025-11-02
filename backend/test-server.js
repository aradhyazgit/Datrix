const express = require('express');
const app = express();
const PORT = 3001; // Using a different port to avoid conflicts

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test route
app.get('/test', (req, res) => {
  console.log('Test route hit!');
  res.json({ message: 'Test route is working!' });
});

// Data routes test
const dataRouter = express.Router();
dataRouter.get('/test', (req, res) => {
  console.log('Data test route hit!');
  res.json({ message: 'Data routes are working!' });
});

app.use('/api/data', dataRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Test server running on http://localhost:${PORT}`);
  console.log('Available routes:');
  console.log(`- GET http://localhost:${PORT}/test`);
  console.log(`- GET http://localhost:${PORT}/api/data/test`);
});
