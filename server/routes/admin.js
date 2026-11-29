const router = require('express').Router();
const Campaign = require('../models/Campaign');
const { requireRole, wrap } = require('../auth');

router.use(requireRole('admin'));

router.get('/campaigns', wrap(async (req, res) => {
  res.json(await Campaign.find().populate('creator', 'name email').sort('-createdAt'));
}));

router.patch('/campaigns/:id', wrap(async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be approved or rejected' });
  }
  const campaign = await Campaign.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!campaign) return res.status(404).json({ message: 'Campaign not found' });
  res.json(campaign);
}));

module.exports = router;
