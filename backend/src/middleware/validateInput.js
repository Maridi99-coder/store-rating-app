import { body, validationResult } from 'express-validator';

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const nameRule = body('name')
  .trim()
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be between 20 and 60 characters long.');

const addressRule = body('address')
  .trim()
  .isLength({ min: 1, max: 400 })
  .withMessage('Address must be at most 400 characters long.');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Must be a valid email address.')
  .normalizeEmail();

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8-16 characters long.')
  .matches(/(?=.*[A-Z])/)
  .withMessage('Password must contain at least one uppercase letter.')
  .matches(/(?=.*[!@#$%^&*])/)
  .withMessage('Password must contain at least one special character (!@#$%^&*).');

export const validateSignup = [nameRule, emailRule, addressRule, passwordRule, handleValidation];

export const validateAdminCreateUser = [
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  body('role')
    .optional()
    .isIn(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
    .withMessage('Role must be ADMIN, NORMAL_USER, or STORE_OWNER.'),
  handleValidation
];

export const validateStoreCreate = [
  body('name').trim().notEmpty().withMessage('Store name is required.'),
  emailRule,
  addressRule,
  body('ownerId').trim().notEmpty().withMessage('ownerId is required.'),
  handleValidation
];

export const validateLogin = [
  emailRule,
  body('password').notEmpty().withMessage('Password is required.'),
  handleValidation
];

export const validateUpdatePassword = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword')
    .isLength({ min: 8, max: 16 })
    .withMessage('New password must be 8-16 characters long.')
    .matches(/(?=.*[A-Z])/)
    .withMessage('New password must contain at least one uppercase letter.')
    .matches(/(?=.*[!@#$%^&*])/)
    .withMessage('New password must contain at least one special character (!@#$%^&*).'),
  handleValidation
];

export const validateRating = [
  body('value')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating value must be an integer between 1 and 5.'),
  handleValidation
];
