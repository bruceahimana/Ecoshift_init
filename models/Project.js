const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a project title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a project description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['waste-management', 'renewable-energy', 'education', 'community', 'green-spaces', 'recycling']
  },
  status: {
    type: String,
    enum: ['planning', 'active', 'completed', 'paused'],
    default: 'planning'
  },
  location: {
    type: String,
    required: [true, 'Please add a location']
  },
  startDate: {
    type: Date,
    required: [true, 'Please add a start date']
  },
  endDate: {
    type: Date
  },
  budget: {
    type: Number,
    required: [true, 'Please add a budget']
  },
  image: {
    type: String,
    default: 'default-project.jpg'
  },
  impact: {
    peopleReached: {
      type: Number,
      default: 0
    },
    wasteReduced: {
      type: Number,
      default: 0
    },
    treesPlanted: {
      type: Number,
      default: 0
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Project', projectSchema);