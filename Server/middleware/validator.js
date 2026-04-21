const { check, validationResult } = require('express-validator');

// Registration validation rules
const registerValidation = [
  check('name', 'Name is required').not().isEmpty().trim().escape(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Please enter a password with 6 or more characters, including at least one number and one letter')
    .isLength({ min: 6 })
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/),
  check('phone', 'Please enter a valid 10-digit phone number')
    .isLength({ min: 10, max: 10 })
    .isNumeric(),
  check('role', 'Invalid role').optional().isIn(['Student', 'PropertyOwner']),
];

// Login validation rules
const loginValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists(),
];

// Middleware to catch and return validation errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Return formatted errors as an array of messages
    return res.status(400).json({ errors: errors.array().map(err => err.msg) });
  }
  next();
};

module.exports = {
  registerValidation,
  loginValidation,
  validate
};
