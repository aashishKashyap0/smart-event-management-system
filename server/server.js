const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const Auditorium = require('./models/Auditorium');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const audiRoutes = require('./routes/audi');
const hodRoutes = require('./routes/hod');
const aiRoutes = require('./routes/ai');


const app = express();

// CORS configuration - supports multiple origins
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean); // Remove undefined values

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || process.env.FRONTEND_URL === '*') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

console.log('🔧 Allowed CORS Origins:', allowedOrigins);

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const seedDefaultAuditoriums = async () => {
  try {
    const count = await Auditorium.countDocuments();
    if (count === 0) {
      await Auditorium.insertMany([
        {
          name: 'Main Auditorium',
          capacity: 500,
          location: 'Building A, Ground Floor',
          facilities: ['Projector', 'Sound System', 'AC', 'Stage']
        },
        {
          name: 'Seminar Hall 1',
          capacity: 150,
          location: 'Building B, First Floor',
          facilities: ['Projector', 'Whiteboard', 'AC']
        },
        {
          name: 'Open Air Theatre',
          capacity: 300,
          location: 'Campus Grounds',
          facilities: ['Stage', 'Sound System', 'Lighting']
        }
      ]);
      console.log('✅ Default auditoriums seeded successfully');
    }
  } catch (error) {
    console.error('❌ Error seeding default auditoriums:', error);
  }
};

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB connected successfully');
    await seedDefaultAuditoriums();
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/audi', audiRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/ai', aiRoutes); 

// Health check route
app.get('/', (req, res) => {
  res.json({ message: 'College Event Management API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});