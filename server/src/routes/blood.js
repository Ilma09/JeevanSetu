
import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const BLOOD_GROUPS = [
  'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
];

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed.',
      details: errors.array()
    });
  }

  next();
};

const phoneValidator = (field) =>
  body(field)
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Enter a valid 10-digit Indian mobile number.');


// --------------------------------------------------
// GET /api/blood/requests
// Public: Browse open blood requests.
// Phone numbers are never exposed in this listing.
// --------------------------------------------------

router.get(
  '/requests',
  query('bloodGroup').optional().isIn(BLOOD_GROUPS),
  query('district').optional().trim().isLength({ max: 100 }),
  query('state').optional().trim().isLength({ max: 100 }),
  query('status').optional().isIn(['OPEN', 'FULFILLED', 'CANCELLED']),
  validate,
  async (req, res, next) => {
    try {
      const { bloodGroup, district, state, status } = req.query;

      const where = {
        status: status || 'OPEN'
      };

      if (bloodGroup) where.bloodGroup = bloodGroup;
      if (district) where.district = { contains: district, mode: 'insensitive' };
      if (state) where.state = { contains: state, mode: 'insensitive' };

      const requests = await prisma.bloodRequest.findMany({
        where,
        select: {
          id: true,
          bloodGroup: true,
          units: true,
          hospitalName: true,
          city: true,
          district: true,
          state: true,
          neededBy: true,
          notes: true,
          status: true,
          isVerified: true,
          createdAt: true
        },
        orderBy: [
          { neededBy: 'asc' },
          { createdAt: 'desc' }
        ],
        take: 100
      });

      return res.json({
        requests,
        count: requests.length
      });
    } catch (error) {
      next(error);
    }
  }
);


// --------------------------------------------------
// POST /api/blood/requests
// Protected: Create a blood request.
// --------------------------------------------------

router.post(
  '/requests',
  requireAuth,
  body('bloodGroup').isIn(BLOOD_GROUPS),
  body('units').isInt({ min: 1, max: 20 }).toInt(),
  body('hospitalName').trim().isLength({ min: 2, max: 150 }),
  body('city').trim().isLength({ min: 2, max: 100 }),
  body('district').trim().isLength({ min: 2, max: 100 }),
  body('state').trim().isLength({ min: 2, max: 100 }),
  body('neededBy').isISO8601(),
  phoneValidator('contactPhone'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  validate,
  async (req, res, next) => {
    try {
      const {
        bloodGroup,
        units,
        hospitalName,
        city,
        district,
        state,
        neededBy,
        contactPhone,
        notes
      } = req.body;

      const request = await prisma.bloodRequest.create({
        data: {
          requesterId: req.auth.sub,
          bloodGroup,
          units,
          hospitalName,
          city,
          district,
          state,
          neededBy: new Date(neededBy),
          contactPhone,
          notes: notes || null
        },
        select: {
          id: true,
          bloodGroup: true,
          units: true,
          hospitalName: true,
          city: true,
          district: true,
          state: true,
          neededBy: true,
          status: true,
          isVerified: true,
          createdAt: true
        }
      });

      return res.status(201).json({
        message: 'Blood request created successfully.',
        request
      });
    } catch (error) {
      next(error);
    }
  }
);


// --------------------------------------------------
// GET /api/blood/my-requests
// Protected: View the logged-in user's requests.
// --------------------------------------------------

router.get('/my-requests', requireAuth, async (req, res, next) => {
  try {
    const requests = await prisma.bloodRequest.findMany({
      where: {
        requesterId: req.auth.sub
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json({
      requests,
      count: requests.length
    });
  } catch (error) {
    next(error);
  }
});


// --------------------------------------------------
// PATCH /api/blood/requests/:id/status
// Protected: Only the request owner can update status.
// --------------------------------------------------

router.patch(
  '/requests/:id/status',
  requireAuth,
  param('id').notEmpty(),
  body('status').isIn(['OPEN', 'FULFILLED', 'CANCELLED']),
  validate,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const existing = await prisma.bloodRequest.findFirst({
        where: {
          id,
          requesterId: req.auth.sub
        }
      });

      if (!existing) {
        return res.status(404).json({
          error: 'Blood request not found.'
        });
      }

      const request = await prisma.bloodRequest.update({
        where: { id },
        data: { status }
      });

      return res.json({
        message: 'Blood request status updated.',
        request
      });
    } catch (error) {
      next(error);
    }
  }
);


// --------------------------------------------------
// GET /api/blood/donor
// Protected: View the logged-in user's donor profile.
// --------------------------------------------------

router.get('/donor', requireAuth, async (req, res, next) => {
  try {
    const donor = await prisma.bloodDonor.findUnique({
      where: {
        userId: req.auth.sub
      }
    });

    return res.json({ donor });
  } catch (error) {
    next(error);
  }
});


// --------------------------------------------------
// PUT /api/blood/donor
// Protected: Register or update donor profile.
// --------------------------------------------------

router.put(
  '/donor',
  requireAuth,
  body('bloodGroup').isIn(BLOOD_GROUPS),
  body('city').trim().isLength({ min: 2, max: 100 }),
  body('district').trim().isLength({ min: 2, max: 100 }),
  body('state').trim().isLength({ min: 2, max: 100 }),
  phoneValidator('phone'),
  validate,
  async (req, res, next) => {
    try {
      const {
        bloodGroup,
        city,
        district,
        state,
        phone
      } = req.body;

      const donor = await prisma.bloodDonor.upsert({
        where: {
          userId: req.auth.sub
        },
        update: {
          bloodGroup,
          city,
          district,
          state,
          phone
        },
        create: {
          userId: req.auth.sub,
          bloodGroup,
          city,
          district,
          state,
          phone
        }
      });

      return res.json({
        message: 'Donor profile saved successfully.',
        donor
      });
    } catch (error) {
      next(error);
    }
  }
);


// --------------------------------------------------
// PATCH /api/blood/donor/availability
// Protected: Change donor availability.
// --------------------------------------------------

router.patch(
  '/donor/availability',
  requireAuth,
  body('isAvailable').isBoolean().toBoolean(),
  validate,
  async (req, res, next) => {
    try {
      const donor = await prisma.bloodDonor.updateMany({
        where: {
          userId: req.auth.sub
        },
        data: {
          isAvailable: req.body.isAvailable
        }
      });

      if (donor.count === 0) {
        return res.status(404).json({
          error: 'Register as a donor before changing availability.'
        });
      }

      const updatedDonor = await prisma.bloodDonor.findUnique({
        where: {
          userId: req.auth.sub
        }
      });

      return res.json({
        message: 'Donor availability updated.',
        donor: updatedDonor
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

