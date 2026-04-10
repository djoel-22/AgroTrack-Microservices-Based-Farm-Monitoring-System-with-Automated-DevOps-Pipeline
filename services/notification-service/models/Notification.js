/**
 * Notification / Alert Mongoose Model
 */

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['LOW_MOISTURE', 'HIGH_TEMPERATURE', 'LOW_TEMPERATURE', 'SYSTEM', 'INFO'],
      default: 'INFO',
    },
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info'],
      default: 'info',
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
    },
    field_location: {
      type: String,
      default: 'Unknown',
    },
    crop_name: {
      type: String,
      default: 'Unknown',
    },
    value: {
      type: Number, // The triggering sensor value
      default: null,
    },
    threshold: {
      type: Number, // The threshold that was breached
      default: null,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
