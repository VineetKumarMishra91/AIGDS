const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const dataRoutes = require('./routes/dataRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Main DB connection
// Using 127.0.0.1 instead of localhost for local dev reliability
const mongooseURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aigrid_db';

mongoose.connect(mongooseURI)
  .then(() => console.log('MongoDB Initialized: aigrid_db'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
