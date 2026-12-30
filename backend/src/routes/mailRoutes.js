import { Router } from "express";
import {
  sendApprovalEmailController,
  getSentEmailsController,
} from "../controllers/mailController.js";

const router = Router();

router.post("/send-approval", sendApprovalEmailController);
router.get("/sent", getSentEmailsController);

export default router;
