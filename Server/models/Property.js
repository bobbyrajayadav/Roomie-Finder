const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  roomType: {
    type: String,
    enum: ['PG', 'Room', 'Flat'],
    required: [true, 'Room type is required']
  },
  rent: {
    type: Number,
    required: [true, 'Rent cost is required']
  },
  location: {
    type: String,
    required: [true, 'Location/Address is required'],
  },
  amenities: {
    type: [String],
    default: []
  },
  images: {
    type: [String], // Will store Cloudinary URLs
    default: []
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Property', propertySchema);
