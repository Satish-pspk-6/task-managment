const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendTaskEmail = async ({ to, subject, text }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('Email credentials not set — skipping email send.');
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error('Failed to send email:', error.message);
  }
};

const sendTaskCreatedEmail = (userEmail, task) =>
  sendTaskEmail({
    to: userEmail,
    subject: `Task created: ${task.title}`,
    text: `Your task "${task.title}" was created with priority ${task.priority}${
      task.dueDate ? ` and is due on ${new Date(task.dueDate).toDateString()}` : ''
    }.`,
  });

const sendTaskCompletedEmail = (userEmail, task) =>
  sendTaskEmail({
    to: userEmail,
    subject: `Task completed: ${task.title}`,
    text: `Nice work — you marked "${task.title}" as DONE.`,
  });

module.exports = { sendTaskEmail, sendTaskCreatedEmail, sendTaskCompletedEmail };
