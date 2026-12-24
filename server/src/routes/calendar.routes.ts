import { Router } from "express";
import {
  getCalendars,
  createCalendar,
  updateCalendar,
  deleteCalendar,
} from "../controllers/calendar.controller";

const router = Router();

router.get("/", getCalendars);
router.post("/", createCalendar);
router.patch("/:id", updateCalendar);
router.delete("/:id", deleteCalendar);

export default router;
