const express = require('express');
const router = express.Router();
const { getProperties, getPropertyById, createProperty, getMyProperties, updateProperty, deleteProperty } = require('../controllers/propertyController');
const { protect, ownerOnly } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/me')
  .get(protect, ownerOnly, getMyProperties);

router.route('/')
  .get(getProperties)
  .post(protect, ownerOnly, upload.array('images', 5), createProperty);

router.route('/:id')
  .get(getPropertyById)
  .put(protect, ownerOnly, upload.array('images', 5), updateProperty)
  .delete(protect, ownerOnly, deleteProperty);

module.exports = router;
