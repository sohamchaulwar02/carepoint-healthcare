import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/authMiddleware.js";
import { allowRoles } from "../middleware/roleMiddleware.js";
import { suggestSpecialties } from "../controllers/symptomController.js";

const symptomLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many symptom checks. Please try again in a few minutes.",
  },
});

const r = Router();
r.post("/suggest", symptomLimiter, protect, allowRoles("patient"), suggestSpecialties);

export default r;
