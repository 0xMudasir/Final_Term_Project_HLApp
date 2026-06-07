const nodemailer = require('nodemailer');

/**
 * True when no real SMTP credentials are configured (still the .env placeholders).
 * In that case we "simulate" emails by logging them, so the app works out of the box.
 */
const isSimulated = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  return !user || !pass || user.includes('your_email') || pass.includes('your_app_password');
};

let transporter = null;
const getTransporter = () => {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  return transporter;
};

/**
 * Send an email. Never throws — failures are logged so they can't break a request.
 * Returns { sent: boolean, simulated: boolean }.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  if (isSimulated()) {
    console.log(`📧 [SIMULATED EMAIL] To: ${to} | Subject: ${subject}\n   ${text || ''}`);
    return { sent: false, simulated: true };
  }

  try {
    await getTransporter().sendMail({
      from: `HealthLink <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    });
    console.log(`📧 Email sent to ${to}: ${subject}`);
    return { sent: true, simulated: false };
  } catch (error) {
    console.error(`📧 Email failed to ${to}: ${error.message}`);
    return { sent: false, simulated: false };
  }
};

module.exports = sendEmail;
