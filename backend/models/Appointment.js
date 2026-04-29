const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  basePriority: { type: Number, required: true, enum: [1, 2, 3] }, // 1: Low, 2: Normal, 3: Urgent
  status: { type: String, enum: ['waiting', 'processing', 'completed'], default: 'waiting' },
  createdAt: { type: Date, default: Date.now },
  processedAt: { type: Date }
});

module.exports = mongoose.model('Appointment', appointmentSchema);
