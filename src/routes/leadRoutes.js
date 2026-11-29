const express = require('express');
const { body } = require('express-validator');
const {
  createLead,
  getAllLeads,
  getLead,
  updateLead,
  deleteLead,
  getLeadStats,
  convertLead,
  createPublicLead
} = require('../controllers/leadController');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

const SOURCES = ['website', 'referral', 'social', 'cold-outreach', 'ad', 'event', 'other'];
const PRIORITIES = ['hot', 'warm', 'cold'];
const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost', 'on-hold'];

// Shared field validators (used for create & update; `required` toggles the name check).
const leadFields = (required) => [
  required
    ? body('name').trim().notEmpty().withMessage('Lead name is required').isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters')
    : body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters'),
  body('company').optional().trim().isLength({ max: 200 }).withMessage('Company cannot exceed 200 characters'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().trim().isLength({ max: 20 }).withMessage('Phone number cannot exceed 20 characters'),
  body('source').optional().isIn(SOURCES).withMessage('Invalid source'),
  body('service').optional().trim().isLength({ max: 200 }).withMessage('Service cannot exceed 200 characters'),
  body('value').optional().isNumeric().withMessage('Value must be a number').isFloat({ min: 0 }).withMessage('Value cannot be negative'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
  body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
  body('assignedTo').optional().trim().isLength({ max: 100 }).withMessage('Assigned-to cannot exceed 100 characters'),
  body('nextFollowUpDate').optional({ checkFalsy: true }).isISO8601().withMessage('Please provide a valid follow-up date'),
  body('notes').optional().trim().isLength({ max: 2000 }).withMessage('Notes cannot exceed 2000 characters')
];

// --- Public lead capture (landing pages, e.g. /hospitality) ---
// Only whitelisted fields are accepted; status, priority, value and ownership are
// always set server-side so a public caller can never edit the pipeline.
const publicLeadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many submissions. Please try again later or WhatsApp us.' }
});

const PUBLIC_PACKAGES = ['Get Found', 'Get Booked', 'Hotel Pro', 'Group / Agency', 'Not sure yet'];
const ATTRIBUTION_PATH = /^\/(?!\/)[^?#]*$/;

const publicLeadFields = [
  body('website_hp').optional().isEmpty().withMessage('Invalid submission'), // honeypot
  body('name').trim().notEmpty().withMessage('Your name is required').isLength({ max: 100 }),
  body('property').trim().notEmpty().withMessage('Property name is required').isLength({ max: 150 }),
  body('location').trim().notEmpty().withMessage('Location is required').isLength({ max: 100 }),
  body('phone').trim().notEmpty().withMessage('WhatsApp number is required')
    .matches(/^[\d\s+\-()]{7,20}$/).withMessage('Please provide a valid phone number'),
  body('email').optional({ checkFalsy: true }).trim().isEmail().withMessage('Please provide a valid email'),
  body('link').optional({ checkFalsy: true }).trim().isLength({ max: 300 }),
  body('package').optional({ checkFalsy: true }).isIn(PUBLIC_PACKAGES).withMessage('Invalid package'),
  body('attribution').optional().isObject(),
  body('attribution.landingPage').optional().isString().isLength({ max: 500 }).matches(ATTRIBUTION_PATH),
  body('attribution.submissionPage').optional().isString().isLength({ max: 500 }).matches(ATTRIBUTION_PATH),
  body('attribution.referrerHost').optional().isString().isLength({ max: 255 }).matches(/^[a-zA-Z0-9.-]*$/)
];

router.post('/public', publicLeadLimiter, publicLeadFields, validate, createPublicLead);

// All routes below require authentication.
router.use(protect);

router
  .route('/')
  .post(leadFields(true), validate, createLead)
  .get(getAllLeads);

router.get('/stats/summary', getLeadStats);

router.post('/:id/convert', convertLead);

router
  .route('/:id')
  .get(getLead)
  .put(leadFields(false), validate, updateLead)
  .delete(deleteLead);

module.exports = router;
