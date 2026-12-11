import cron from "node-cron";
import Appointment from "../models/Appointment.js";
import { sendAppointmentEmail } from "./mailer.js";

function formatISTDate(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export async function runReminderSweep() {
  try {
    const now = new Date();
    const horizon = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const todayIST = formatISTDate(now);

    const candidates = await Appointment.find({
      status: "Pending",
      reminderSent: { $ne: true },
      appointmentDate: { $gte: todayIST },
    })
      .populate("patient", "name email")
      .populate({
        path: "doctor",
        populate: { path: "user", select: "name" },
      });

    for (const appt of candidates) {
      const slotDate = new Date(
        `${appt.appointmentDate}T${appt.startTime}:00+05:30`,
      );

      if (Number.isNaN(slotDate.getTime())) continue;
      if (slotDate <= now || slotDate > horizon) continue;

      const patientEmail = appt.patient?.email;
      const doctorName = appt.doctor?.user?.name || "Your Doctor";

      await sendAppointmentEmail({
        to: patientEmail,
        subject: `Appointment Reminder: ${appt.appointmentDate} at ${appt.startTime}`,
        badgeText: "24-Hour Reminder",
        title: `Upcoming appointment with ${doctorName}`,
        intro: `Hello ${appt.patient?.name || "Patient"}, this is a reminder for your upcoming appointment.`,
        doctorName,
        date: appt.appointmentDate,
        time: `${appt.startTime} – ${appt.endTime}`,
      });

      appt.reminderSent = true;
      await appt.save();
    }
  } catch (error) {
    console.error("[ReminderJob] Sweep failed:", error.message);
  }
}

export async function runAutoStatusSweep() {
  try {
    const now = new Date();
    const cutoff = new Date(now.getTime() - 60 * 60 * 1000);
    const todayIST = formatISTDate(now);

    const pendingPastCandidates = await Appointment.find({
      status: "Pending",
      appointmentDate: { $lte: todayIST },
    });

    let doneCount = 0;
    let noShowCount = 0;

    for (const appt of pendingPastCandidates) {
      const endDate = new Date(
        `${appt.appointmentDate}T${appt.endTime}:00+05:30`,
      );

      if (Number.isNaN(endDate.getTime())) continue;
      if (endDate > cutoff) continue;

      const nextStatus = appt.checkedIn ? "Done" : "No-show";
      const updated = await Appointment.findOneAndUpdate(
        { _id: appt._id, status: "Pending" },
        { status: nextStatus },
        { new: true },
      );

      if (updated) {
        if (nextStatus === "Done") doneCount += 1;
        else noShowCount += 1;
      }
    }

    const totalUpdated = doneCount + noShowCount;
    console.log(
      `[AutoStatusJob] Updated ${totalUpdated} appointment(s) (Done: ${doneCount}, No-show: ${noShowCount}).`,
    );
    return { totalUpdated, doneCount, noShowCount };
  } catch (error) {
    console.error("[AutoStatusJob] Sweep failed:", error.message);
    return { totalUpdated: 0, doneCount: 0, noShowCount: 0 };
  }
}

export function startReminderJob() {
  const task = cron.schedule(
    "*/15 * * * *",
    () => {
      runReminderSweep();
      runAutoStatusSweep();
    },
    { timezone: "Asia/Kolkata" },
  );
  console.log(
    "Appointment reminder & auto-status cron scheduled (every 15 mins, IST).",
  );
  return task;
}
