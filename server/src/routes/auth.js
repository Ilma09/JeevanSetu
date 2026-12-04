
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { randomBytes, createHash } from 'node:crypto';
import rateLimit from 'express-rate-limit';

import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { sendPasswordResetEmail } from '../utils/email.js';

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed.',
      details: errors.array(),
    });
  }

  next();
};

const publicUser = ({ passwordHash, ...user }) => user;

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

const hashToken = (token) =>
  createHash('sha256').update(token).digest('hex');

const resetResponse = {
  message: 'If an account exists with that email, a password reset link will be sent.',
};

// REGISTER
router.post(
  '/register',
  body('name').trim().isLength({ min: 2, max: 80 }),
  body('email').trim().isEmail().normalizeEmail(),
  body('password').isLength({ min: 10, max: 128 }),
  body('phone').optional({ values: 'falsy' }).matches(/^[6-9]\d{9}$/),
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password, phone, state, district } = req.body;

      const exists = await prisma.user.findUnique({
        where: { email },
      });

      if (exists) {
        return res.status(409).json({
          error: 'An account with this email already exists.',
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: { name, email, passwordHash, phone, state, district },
      });

      const token = jwt.sign(
        { sub: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
      );

      return res.status(201).json({
        token,
        user: publicUser(user),
      });
    } catch (error) {
      next(error);
    }
  }
);

// LOGIN
router.post(
  '/login',
  body('email').trim().isEmail().normalizeEmail(),
  body('password').isString().notEmpty(),
  validate,
  async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email: req.body.email },
      });

      if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
        return res.status(401).json({
          error: 'Invalid email or password.',
        });
      }

      const token = jwt.sign(
        { sub: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
      );

      return res.json({
        token,
        user: publicUser(user),
      });
    } catch (error) {
      next(error);
    }
  }
);

// FORGOT PASSWORD
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  body('email').trim().isEmail().normalizeEmail(),
  validate,
  async (req, res, next) => {
    try {
      const user = await prisma.user.findUnique({
        where: { email: req.body.email },
      });

      // Always return the same response for unknown emails.
      if (!user) {
        return res.json(resetResponse);
      }

      // Remove expired or previously used tokens.
      await prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          OR: [
            { expiresAt: { lte: new Date() } },
            { usedAt: { not: null } },
          ],
        },
      });

      // Invalidate earlier unused links.
      await prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
      });

      const rawToken = randomBytes(32).toString('hex');
      const tokenHash = hashToken(rawToken);

      const resetRecord = await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });

      const resetUrl =
        `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;

      try {
        await sendPasswordResetEmail(user.email, resetUrl);
      } catch (emailError) {
        await prisma.passwordResetToken.delete({
          where: { id: resetRecord.id },
        });

        console.error('Password reset email failed:', emailError);
      }

      return res.json(resetResponse);
    } catch (error) {
      next(error);
    }
  }
);

// RESET PASSWORD
router.post(
  '/reset-password',
  resetPasswordLimiter,
  body('token').isString().isLength({ min: 64, max: 64 }),
  body('password').isString().isLength({ min: 10, max: 128 }),
  validate,
  async (req, res, next) => {
    try {
      const { token, password } = req.body;
      const tokenHash = hashToken(token);
      const now = new Date();

      const resetRecord = await prisma.passwordResetToken.findFirst({
        where: {
          tokenHash,
          usedAt: null,
          expiresAt: { gt: now },
        },
      });

      if (!resetRecord) {
        return res.status(400).json({
          error: 'This reset link is invalid or has expired. Request a new one.',
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const success = await prisma.$transaction(async (tx) => {
        // Claim the token atomically to prevent reuse.
        const claimed = await tx.passwordResetToken.updateMany({
          where: {
            id: resetRecord.id,
            usedAt: null,
            expiresAt: { gt: now },
          },
          data: { usedAt: now },
        });

        if (claimed.count !== 1) {
          return false;
        }

        await tx.user.update({
          where: { id: resetRecord.userId },
          data: { passwordHash },
        });

        // Invalidate every other outstanding reset token.
        await tx.passwordResetToken.updateMany({
          where: {
            userId: resetRecord.userId,
            usedAt: null,
          },
          data: { usedAt: now },
        });

        return true;
      });

      if (!success) {
        return res.status(400).json({
          error: 'This reset link is invalid or has expired. Request a new one.',
        });
      }

      return res.json({
        message: 'Password reset successful. You can now log in.',
      });
    } catch (error) {
      next(error);
    }
  }
);

// CURRENT USER PROFILE
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth.sub },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        state: true,
        district: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

export default router;
