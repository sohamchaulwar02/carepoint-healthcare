import nodemailer from "nodemailer";

const CLINIC_NAME = process.env.CLINIC_NAME || "CarePoint Medical Center";
const CLINIC_ADDRESS =
  process.env.CLINIC_ADDRESS || "123 Health Avenue, CarePoint City";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } =
    process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  return transporter;
}

function buildEmailHtml({ title, intro, doctorName, date, time, badgeText }) {
  return `
    <div style="font-family: Inter, Arial, sans-serif; background:#f8fafc; padding:24px; color:#1e293b;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; overflow:hidden;">
        <div style="background:#0f766e; color:#ffffff; padding:20px 24px;">
          <h2 style="margin:0; font-size:20px;">${CLINIC_NAME}</h2>
          <p style="margin:4px 0 0; font-size:12px; opacity:0.9;">${CLINIC_ADDRESS}</p>
        </div>
        <div style="padding:24px;">
          <span style="display:inline-block; background:#f0fdfa; color:#0f766e; font-size:12px; font-weight:700; padding:4px 10px; border-radius:999px; margin-bottom:12px;">
            ${badgeText}
          </span>
          <h3 style="margin:0 0 8px; font-size:18px; color:#0f172a;">${title}</h3>
          <p style="margin:0 0 20px; font-size:14px; color:#475569; line-height:1.5;">${intro}</p>
          <table style="width:100%; border-collapse:collapse; background:#f8fafc; border-radius:12px; overflow:hidden;">
            <tr>
              <td style="padding:10px 14px; font-size:13px; color:#64748b; border-bottom:1px solid #e2e8f0;">Doctor</td>
              <td style="padding:10px 14px; font-size:13px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${doctorName}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px; font-size:13px; color:#64748b; border-bottom:1px solid #e2e8f0;">Date</td>
              <td style="padding:10px 14px; font-size:13px; font-weight:600; color:#0f172a; border-bottom:1px solid #e2e8f0;">${date}</td>
            </tr>
            <tr>
              <td style="padding:10px 14px; font-size:13px; color:#64748b;">Time (IST)</td>
              <td style="padding:10px 14px; font-size:13px; font-weight:600; color:#0f172a;">${time}</td>
            </tr>
          </table>
          <p style="margin:20px 0 0; font-size:12px; color:#64748b;">
            Clinic: ${CLINIC_NAME}, ${CLINIC_ADDRESS}
          </p>
        </div>
      </div>
    </div>
  `;
}

export async function sendAppointmentEmail({
  to,
  subject,
  title,
  intro,
  doctorName,
  date,
  time,
  badgeText,
}) {
  try {
    if (!to) return false;
    const tx = getTransporter();
    if (!tx) {
      console.warn(
        `[Mailer] SMTP not configured. Skipped "${subject}" to ${to}.`,
      );
      return false;
    }

    await tx.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html: buildEmailHtml({
        title,
        intro,
        doctorName,
        date,
        time,
        badgeText,
      }),
    });
    return true;
  } catch (error) {
    console.error(`[Mailer] Failed to send "${subject}":`, error.message);
    return false;
  }
}
