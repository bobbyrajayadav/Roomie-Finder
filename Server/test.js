const mongoose = require('mongoose');
const Message = require('./models/Message');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const currentUserId = new mongoose.Types.ObjectId('69d9201999020b01e9b9da4d'); // Owner
    const inbox = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: currentUserId }, { receiverId: currentUserId }]
        }
      },
      { $sort: { createdAt: -1 } },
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
      }
    ]);
    console.log(JSON.stringify(inbox, null, 2));
    process.exit(0);
}).catch(e => { console.error(e); process.exit(1); });
