const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      default: 'Untitled Document',
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    createdBy: {
      type: String,
      default: 'Anonymous',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);
