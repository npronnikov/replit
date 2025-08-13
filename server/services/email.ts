import nodemailer from "nodemailer";

const EMAIL_HOST = process.env.EMAIL_HOST || "smtp.gmail.com";
const EMAIL_PORT = parseInt(process.env.EMAIL_PORT || "587");
const EMAIL_USER = process.env.EMAIL_USER || "";
const EMAIL_PASS = process.env.EMAIL_PASS || "";

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: false,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    if (!EMAIL_USER || !EMAIL_PASS) {
      console.warn("Email credentials not configured, skipping email send");
      return false;
    }

    await transporter.sendMail({
      from: `"TaskFlow Pro" <${EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
};

export const sendTaskAssignmentNotification = async (
  userEmail: string,
  userName: string,
  taskTitle: string,
  assignerName: string
) => {
  const subject = `Новая задача: ${taskTitle}`;
  const html = `
    <h2>Вам назначена новая задача</h2>
    <p>Привет, ${userName}!</p>
    <p><strong>${assignerName}</strong> назначил вам новую задачу:</p>
    <h3>${taskTitle}</h3>
    <p>Войдите в систему для просмотра деталей и начала работы.</p>
    <hr>
    <p><em>TaskFlow Pro - Система управления задачами</em></p>
  `;

  return await sendEmail({
    to: userEmail,
    subject,
    html,
    text: `Вам назначена новая задача: ${taskTitle} от ${assignerName}`,
  });
};

export const sendEscalationNotification = async (
  managerEmail: string,
  managerName: string,
  taskTitle: string,
  assigneeName: string,
  escalationType: string
) => {
  const subject = `Эскалация: ${taskTitle}`;
  const html = `
    <h2>Требуется внимание к задаче</h2>
    <p>Привет, ${managerName}!</p>
    <p>Задача требует вашего внимания:</p>
    <h3>${taskTitle}</h3>
    <p><strong>Исполнитель:</strong> ${assigneeName}</p>
    <p><strong>Тип эскалации:</strong> ${escalationType}</p>
    <p>Войдите в систему для резолюции эскалации.</p>
    <hr>
    <p><em>TaskFlow Pro - Система управления задачами</em></p>
  `;

  return await sendEmail({
    to: managerEmail,
    subject,
    html,
    text: `Эскалация задачи: ${taskTitle} от ${assigneeName}`,
  });
};
