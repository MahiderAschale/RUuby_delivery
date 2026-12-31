
import { Router } from "express";

import {
  getRiderApplicationsController,
  getRiderApplicationByIdController,
} from "../controllers/admin-rider-application.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// All routes require an authenticated admin.
router.use(authenticate, authorize("ADMIN"));

// Get all rider applications.
router.get("/", getRiderApplicationsController);

// Get one rider application with documents.
router.get("/:id", getRiderApplicationByIdController);

export default router;
