const router = require('express').Router();
const crypto = require('crypto');
const Campaign = require('../models/Campaign');
const Pledge = require('../models/Pledge');
const { readUser, requireRole, wrap } = require('../auth');

const supporterCount = async (campaign) => (await Pledge.distinct('supporter', { campaign })).length;

// Only these fields may be set by a creator (not status or raised)
const editable = (body) =>
  Object.fromEntries(
    ['title', 'description', 'goal', 'deadline', 'category']
      .filter((key) => body[key] !== undefined)
      .map((key) => [key, body[key]])
  );

// A date like 2026-12-31 stays open until the end of that day (India time)
const endOfDay = (date) => new Date(`${String(date).slice(0, 10)}T23:59:59+05:30`);

function checkDeadline(data) {
  if (data.deadline === undefined) return null;
  data.deadline = endOfDay(data.deadline);
  return data.deadline > new Date() ? null : 'Deadline must be a valid future date';
}

router.get('/', wrap(async (req, res) => {
  const filter = { status: 'approved' };
  if (typeof req.query.category === 'string' && req.query.category) filter.category = req.query.category;
  res.json(await Campaign.find(filter).populate('creator', 'name').sort('-createdAt'));
}));

router.get('/mine', requireRole('creator'), wrap(async (req, res) => {
  res.json(await Campaign.find({ creator: req.user.id }).sort('-createdAt'));
}));

router.get('/:id', wrap(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id).populate('creator', 'name');
  const user = readUser(req);
  // Unapproved campaigns are visible only to their creator and the admin
  const canSee = campaign && (campaign.status === 'approved' ||
    user?.role === 'admin' || user?.id === String(campaign.creator._id));
  if (!canSee) return res.status(404).json({ message: 'Campaign not found' });
  res.json({ ...campaign.toObject(), supporters: await supporterCount(campaign._id) });
}));

router.post('/', requireRole('creator'), wrap(async (req, res) => {
  const data = editable(req.body);
  if (!data.deadline) return res.status(400).json({ message: 'Deadline is required' });
  const problem = checkDeadline(data);
  if (problem) return res.status(400).json({ message: problem });
  res.status(201).json(await Campaign.create({ ...data, creator: req.user.id }));
}));

router.put('/:id', requireRole('creator'), wrap(async (req, res) => {
  const campaign = await Campaign.findOne({ _id: req.params.id, creator: req.user.id });
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  if (campaign.status === 'approved') {
    return res.status(400).json({ message: 'Approved campaigns cannot be edited' });
  }
  const data = editable(req.body);
  const problem = checkDeadline(data);
  if (problem) return res.status(400).json({ message: problem });
  campaign.set({ ...data, status: 'pending' }); // goes back for approval
  res.json(await campaign.save());
}));

router.delete('/:id', requireRole('creator', 'admin'), wrap(async (req, res) => {
  const filter = { _id: req.params.id };
  if (req.user.role === 'creator') filter.creator = req.user.id;
  const campaign = await Campaign.findOne(filter);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  if (await Pledge.exists({ campaign: campaign._id })) {
    return res.status(400).json({ message: 'A campaign with pledges cannot be deleted' });
  }
  await campaign.deleteOne();
  res.json({ message: 'Deleted' });
}));

router.get('/:id/pledges', wrap(async (req, res) => {
  const pledges = await Pledge.find({ campaign: req.params.id })
    .select('amount supporter createdAt')
    .populate('supporter', 'name')
    .sort('-createdAt')
    .limit(10);
  res.json(pledges);
}));

// Mock payment: no real money and no card details are collected
router.post('/:id/pledges', requireRole('supporter'), wrap(async (req, res) => {
  const { amount, method, simulateFailure } = req.body;
  if (!Number.isInteger(amount) || amount < 10 || amount > 1000000) {
    return res.status(400).json({ message: 'Amount must be a whole number from 10 to 10,00,000' });
  }
  if (!['upi', 'card', 'wallet'].includes(method)) {
    return res.status(400).json({ message: 'Choose a payment method' });
  }
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  if (campaign.status !== 'approved') return res.status(400).json({ message: 'Campaign is not approved' });
  if (campaign.deadline < new Date()) return res.status(400).json({ message: 'Campaign has ended' });
  if (simulateFailure) return res.status(402).json({ message: 'Mock payment failed. Nothing was charged.' });

  const pledge = await Pledge.create({
    campaign: campaign._id,
    supporter: req.user.id,
    amount,
    method,
    transactionId: `MOCK-${crypto.randomUUID()}`
  });
  // $inc is atomic, so two pledges at the same moment are both counted
  const updated = await Campaign.findByIdAndUpdate(campaign._id, { $inc: { raised: amount } }, { new: true });
  const update = { campaignId: campaign.id, raised: updated.raised, supporters: await supporterCount(campaign._id) };
  req.app.get('io').to(`campaign:${campaign.id}`).emit('pledge', update);
  res.status(201).json({ transactionId: pledge.transactionId, ...update });
}));

module.exports = router;
