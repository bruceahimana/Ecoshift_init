const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Project = require('./models/Project');
const User = require('./models/User');

dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Sample projects data
const projects = [
  {
    title: 'Smart Solar-Powered Hubs',
    description: 'Solar-powered waste collection hubs that optimize efficiency and reduce environmental impact through IoT sensors and automated sorting.',
    category: 'renewable-energy',
    status: 'active',
    location: 'Kigali, Rwanda',
    startDate: new Date('2023-01-15'),
    budget: 50000,
    image: 'solar.png',
    impact: {
      peopleReached: 500,
      wasteReduced: 1200,
      treesPlanted: 0
    }
  },
  {
    title: 'Recycling & Responsible Disposal',
    description: 'Promoting recycling and proper disposal to minimize pollution and conserve resources through community programs and educational workshops.',
    category: 'recycling',
    status: 'active',
    location: 'Nairobi, Kenya',
    startDate: new Date('2023-03-01'),
    budget: 30000,
    image: 'recycle.png',
    impact: {
      peopleReached: 1000,
      wasteReduced: 800,
      treesPlanted: 0
    }
  },
  {
    title: 'Environmental Education Program',
    description: 'Engaging communities and youth in learning sustainable practices for a cleaner environment through school programs and public awareness campaigns.',
    category: 'education',
    status: 'active',
    location: 'Kampala, Uganda',
    startDate: new Date('2023-02-10'),
    budget: 25000,
    image: 'education.png',
    impact: {
      peopleReached: 2000,
      wasteReduced: 0,
      treesPlanted: 500
    }
  },
  {
    title: 'Urban Green Spaces Initiative',
    description: 'Transforming waste areas into thriving green spaces that serve communities while promoting biodiversity and urban sustainability.',
    category: 'green-spaces',
    status: 'planning',
    location: 'Dar es Salaam, Tanzania',
    startDate: new Date('2024-01-01'),
    budget: 40000,
    image: 'urban.png',
    impact: {
      peopleReached: 0,
      wasteReduced: 0,
      treesPlanted: 0
    }
  }
];

// Sample admin user
const adminUser = {
  name: 'Admin User',
  email: 'admin@ecoshift.org',
  password: 'admin123',
  role: 'admin'
};

const importData = async () => {
  try {
    // Clear existing data
    await Project.deleteMany();
    await User.deleteMany();
    
    // Insert sample projects
    await Project.insertMany(projects);
    console.log('Projects data imported successfully');
    
    // Create admin user
    await User.create(adminUser);
    console.log('Admin user created successfully');
    
    console.log('Data import completed');
    process.exit();
  } catch (error) {
    console.error('Error importing data:', error);
    process.exit(1);
  }
};

const deleteData = async () => {
  try {
    await Project.deleteMany();
    await User.deleteMany();
    console.log('Data deleted successfully');
    process.exit();
  } catch (error) {
    console.error('Error deleting data:', error);
    process.exit(1);
  }
};

if (process.argv[2] === '-i') {
  importData();
} else if (process.argv[2] === '-d') {
  deleteData();
}