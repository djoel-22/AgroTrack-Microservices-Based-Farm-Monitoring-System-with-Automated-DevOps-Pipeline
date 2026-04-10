/**
 * Sensor Reading Mongoose Model
 */

const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema(
  {
    crop_id: {
      type: String, // Reference to crop from crop-service
      required: false,
      default: 'general',
    },
    crop_name: {
      type: String,
      default: 'Unknown',
    },
    field_location: {
      type: String,
      default: 'Unknown',
    },
    soil_moisture: {
      type: Number,
      required: [true, 'Soil moisture is required'],
      min: 0,
      max: 100,
    },
    temperature: {
      type: Number,
      required: [true, 'Temperature is required'],
      min: -20,
      max: 60,
    },
    humidity: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    is_simulated: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SensorReading', sensorSchema);
