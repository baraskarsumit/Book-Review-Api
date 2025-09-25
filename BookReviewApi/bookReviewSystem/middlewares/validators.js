// common validators for routes using express-validator
const { body, param, query } = require('express-validator');

exports.signupValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min length 6'),
];

exports.loginValidator = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').exists().withMessage('Password required'),
];

exports.bookCreateValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('author').trim().notEmpty().withMessage('Author is required'),
];

exports.reviewCreateValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating 1-5'),
  body('comment').optional().isString(),
];

exports.reviewUpdateValidator = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating 1-5'),
  body('comment').optional().isString(),
];

exports.paginationValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt(),
];