
import { Router } from 'express';
import { prisma } from '../db.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search ?? '').trim();
    const category = String(req.query.category ?? '').trim();

    const where = {
      isActive: true,
      ...(category && {
        category: { equals: category, mode: 'insensitive' },
      }),
      ...(search && {
        OR: [
          { conditionName: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
          { symptoms: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const diseases = await prisma.disease.findMany({
      where,
      orderBy: { conditionName: 'asc' },
      take: 100,
    });

    res.json({
      success: true,
      count: diseases.length,
      disclaimer: 'Informational content only. These records require clinician review.',
      data: diseases,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = String(req.params.id).trim();

    const disease = await prisma.disease.findFirst({
      where: {
        isActive: true,
        OR: [{ id }, { conditionId: id }],
      },
    });

    if (!disease) {
      return res.status(404).json({
        success: false,
        error: 'Condition not found.',
      });
    }

    res.json({
      success: true,
      data: disease,
      disclaimer: 'Informational content only. This record requires clinician review.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
