const express = require('express');
const router = express.Router();
const { getChatHistory, getInbox } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.route('/inbox').get(protect, getInbox);
router.route('/:propertyId/:userId').get(protect, getChatHistory);

module.exports = router;
