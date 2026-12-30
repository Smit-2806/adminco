import express from "express";
import {
  getRegistrationRequests,
  createRegistrationRequest,
  updateRegistrationRequestStatus,
  deleteRegistrationRequest,
} from "../controllers/registrationController.js";

const router = express.Router();

router.get("/", getRegistrationRequests);
router.post("/", createRegistrationRequest);
router.patch("/:id/status", updateRegistrationRequestStatus);
router.delete("/:id", deleteRegistrationRequest);

export default router;
