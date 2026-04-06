const mongoose = require('mongoose');

const gridDataSchema = new mongoose.Schema({
  voltage: { type: Number, required: true },
  load: { type: Number, required: true },
  status: { type: String, enum: ['Normal', 'Warning', 'Critical'], required: true },
  prediction: { type: String, enum: ['None', 'Micro-Blackout Warning'], default: 'None' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GridData', gridDataSchema);
