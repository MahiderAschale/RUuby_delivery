
import { Router } from "express";
import {
  createRiderApplicationController,
} from "../controllers/rider-application.controller.js";
import {
  uploadRiderDocuments,
} from "../middleware/rider-upload.middleware.js";
import {
  validate,
} from "../middleware/validate.middleware.js";
import {
  createRiderApplicationSchema,
} from "../validations/rider-application.validation.js";

const router = Router();

router.post(
  "/",
  uploadRiderDocuments,
  validate(createRiderApplicationSchema),
  createRiderApplicationController,
);

export default router;
