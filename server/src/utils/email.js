
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (email, resetUrl) => {
  await transporter.sendMail({
    from: `"JeevanSetu" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Reset your JeevanSetu password',
    text: `You requested a password reset for your JeevanSetu account.

Open this link to reset your password:
${resetUrl}

This link expires in 30 minutes. If you did not request this, you can ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>JeevanSetu Password Reset</h2>
        <p>We received a request to reset your JeevanSetu password.</p>
        <p>
          <a href="${resetUrl}"
             style="background:#2563eb;color:white;padding:12px 20px;
                    text-decoration:none;border-radius:6px;">
            Reset Password
          </a>
        </p>
        <p>This link expires in 30 minutes and can only be used once.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
};

export const verifyEmailTransport = async () => {
  await transporter.verify();
};
