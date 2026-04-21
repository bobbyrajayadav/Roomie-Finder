const Message = require('../models/Message');

// @desc    Get chat history between two users for a specific property
// @route   GET /api/chat/:propertyId/:userId
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    const { propertyId, userId } = req.params;
    const currentUserId = req.user._id;

    // Find messages where the conversation is between current user and the specified user (owner/student) 
    // regarding the specified property
    const messages = await Message.find({
      propertyId,
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId }
      ]
    }).sort({ createdAt: 1 }); // Oldest to newest

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get owner's inbox (unique list of conversations by property and student)
// @route   GET /api/chat/inbox
// @access  Private
const getInbox = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const inbox = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: currentUserId }, { receiverId: currentUserId }]
        }
      },
      {
        $sort: { createdAt: -1 } 
      },
      {
        $group: {
          _id: {
            propertyId: "$propertyId",
            contactId: {
              $cond: { if: { $eq: ["$senderId", currentUserId] }, then: "$receiverId", else: "$senderId" }
            }
          },
          lastMessage: { $first: "$text" },
          lastMessageDate: { $first: "$createdAt" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id.contactId",
          foreignField: "_id",
          as: "contact"
        }
      },
      {
        $lookup: {
          from: "properties",
          localField: "_id.propertyId",
          foreignField: "_id",
          as: "property"
        }
      },
      {
        $unwind: "$contact"
      },
      {
        $unwind: "$property"
      },
      {
        $project: {
          "contact.password": 0 
        }
      },
      {
        $sort: { lastMessageDate: -1 }
      }
    ]);

    res.json(inbox);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChatHistory, getInbox };
