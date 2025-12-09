// Minimal sendEmail stub used by controllers during development
// Replace with real email service (nodemailer, sendgrid, etc.) when ready
const sendEmail = async (to, subject, html) => {
  try {
    console.log(`Sending email to ${to} - subject: ${subject}`);
    // In production, integrate with an email provider here.
    return true;
  } catch (err) {
    console.error(`sendEmail error: ${err.message}`);
    throw err;
  }
};

export default sendEmail;
