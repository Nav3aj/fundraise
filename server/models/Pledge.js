const { Schema, model } = require('mongoose');

module.exports = model('Pledge', new Schema({
  campaign: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true, index: true },
  supporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 10 },
  method: { type: String, enum: ['upi', 'card', 'wallet'], required: true },
  transactionId: { type: String, required: true }
}, { timestamps: true }));
