const { Schema, model } = require('mongoose');

const CATEGORIES = ['Technology', 'Education', 'Health', 'Art', 'Environment', 'Community'];

const Campaign = model('Campaign', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  goal: { type: Number, required: true, min: 100 },
  deadline: { type: Date, required: true },
  category: { type: String, required: true, enum: CATEGORIES },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  creator: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  raised: { type: Number, default: 0 }
}, { timestamps: true }));

module.exports = Campaign;
