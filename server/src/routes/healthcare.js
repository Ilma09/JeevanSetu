
import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

const allowedTypes = [
  'HOSPITAL',
  'PHC',
  'CHC',
  'CLINIC',
  'PHARMACY',
  'BLOOD_BANK',
  'MEDICAL_COLLEGE',
  'DISPENSARY',
  'DIAGNOSTIC_CENTRE',
];

router.get('/facilities', async (req, res, next) => {
  try {
    const {
      state,
      district,
      type,
      search,
      verified,
      page = '1',
      limit = '50',
    } = req.query;

    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(
      100,
      Math.max(1, Number.parseInt(limit, 10) || 50)
    );

    const where = {
      isActive: true,
    };

    if (state) {
      where.state = {
        equals: String(state).trim(),
        mode: 'insensitive',
      };
    }

    if (district) {
      where.district = {
        equals: String(district).trim(),
        mode: 'insensitive',
      };
    }

    if (type && type !== 'ALL') {
      const facilityType = String(type).toUpperCase();

      if (!allowedTypes.includes(facilityType)) {
        return res.status(400).json({
          error: 'Invalid facility type.',
        });
      }

      where.facilityType = facilityType;
    }

    if (search) {
      where.name = {
        contains: String(search).trim(),
        mode: 'insensitive',
      };
    }

    if (verified === 'true') {
      where.isVerified = true;
    }

    const [facilities, total] = await Promise.all([
      prisma.healthcareFacility.findMany({
        where,
        orderBy: [
          { state: 'asc' },
          { district: 'asc' },
          { name: 'asc' },
        ],
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),

      prisma.healthcareFacility.count({ where }),
    ]);

    res.json({
      facilities,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/states', async (_req, res, next) => {
  try {
    const states = await prisma.healthcareFacility.findMany({
      where: { isActive: true },
      distinct: ['state'],
      select: { state: true },
      orderBy: { state: 'asc' },
    });

    res.json({
      states: states.map(item => item.state),
    });
  } catch (error) {
    next(error);
  }
});

router.get('/districts', async (req, res, next) => {
  try {
    const state = String(req.query.state || '').trim();

    if (!state) {
      return res.status(400).json({
        error: 'State is required.',
      });
    }

    const districts = await prisma.healthcareFacility.findMany({
      where: {
        state: {
          equals: state,
          mode: 'insensitive',
        },
        isActive: true,
      },
      distinct: ['district'],
      select: { district: true },
      orderBy: { district: 'asc' },
    });

    res.json({
      districts: districts.map(item => item.district),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
