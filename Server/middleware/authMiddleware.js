const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1]; // ye line token ko extract karti hai but isme [1] kyu hai batao kyuki 
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123'); // Fallback secret

      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const ownerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'PropertyOwner') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as a property owner' });
  }
};

module.exports = { protect, ownerOnly };
