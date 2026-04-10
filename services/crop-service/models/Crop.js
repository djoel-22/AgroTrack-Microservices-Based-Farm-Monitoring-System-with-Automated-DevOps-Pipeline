/**
 * Crop Mongoose Model
 */

const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema(
  {
    crop_name: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Crop type is required'],
      enum: ['Vegetable', 'Fruit', 'Grain', 'Legume', 'Herb', 'Other'],
      default: 'Other',
    },
    field_location: {
      type: String,
      required: [true, 'Field location is required'],
      trim: true,
    },
    growth_stage: {
      type: String,
      enum: ['Seedling', 'Vegetative', 'Flowering', 'Fruiting', 'Harvest', 'Dormant'],
      default: 'Seedling',
    },
    owner_id: {
      type: String, // User ID from user-service JWT
      required: false,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Crop', cropSchema);
