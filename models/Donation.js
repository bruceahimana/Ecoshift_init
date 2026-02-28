const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donorName: {
    type: String,
    required: [true, 'Please add donor name'],
    trim: true
  },
  donorEmail: {
    type: String,
    required: [true, 'Please add donor email'],
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  amount: {
    type: Number,
    required: [true, 'Please add donation amount'],
    min: [1, 'Amount must be at least 1']
  },
  currency: {
    type: String,
    enum: ['GHS', 'USD', 'EUR', 'RWF', 'KES'],
    default: 'GHS'
  },
  paymentMethod: {
    type: String,
    required: [true, 'Please add payment method'],
    enum: ['PayPal', 'MasterCard', 'Visa', 'Momo Pay', 'Bank Transfer']
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Please specify a project']
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  anonymous: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Donation', donationSchema);