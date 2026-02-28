const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch((err) => console.log('MongoDB connection error:', err));

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', require('./routes/api'));

// Basic route
app.get('/', (req, res) => {
  res.send('EcoShift Backend API is running!');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const error = {
      success: false,
      message: `Resource not found with id of ${err.value}`
    };
    return res.status(404).json(error);
  }
  
  // Mongoose duplicate key
  if (err.code === 11000) {
    const error = {
      success: false,
      message: 'Duplicate field value entered'
    };
    return res.status(400).json(error);
  }
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    const error = {
      success: false,
      message: 'Validation Error',
      error: message
    };
    return res.status(400).json(error);
  }
  
  res.status(500).json({
    success: false,
    message: 'Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;