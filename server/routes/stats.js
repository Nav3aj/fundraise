const router = require('express').Router();
const Pledge = require('../models/Pledge');
const { wrap } = require('../auth');

router.get('/', wrap(async (req, res) => {
  const [result] = await Pledge.aggregate([
    {
      $facet: {
        totals: [
          { $group: { _id: null, raised: { $sum: '$amount' }, supporters: { $addToSet: '$supporter' } } },
          { $project: { _id: 0, raised: 1, supporters: { $size: '$supporters' } } }
        ],
        categories: [
          { $lookup: { from: 'campaigns', localField: 'campaign', foreignField: '_id', as: 'c' } },
          { $unwind: '$c' },
          { $group: { _id: '$c.category', raised: { $sum: '$amount' } } },
          { $sort: { raised: -1 } }
        ]
      }
    }
  ]);
  res.json({ ...(result.totals[0] || { raised: 0, supporters: 0 }), categories: result.categories });
}));

module.exports = router;
