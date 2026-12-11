import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startReminderJob } from "./utils/reminderJob.js";

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => {
    startReminderJob();
    app.listen(PORT, () => console.log(`API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
