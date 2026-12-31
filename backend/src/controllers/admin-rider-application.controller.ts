
import type { Request, Response } from "express";

import {
  getRiderApplications,
  getRiderApplicationById,
} from "../services/admin-rider-application.service.js";

export const getRiderApplicationsController = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const applications = await getRiderApplications();

    res.status(200).json({
      success: true,
      message: "Rider applications retrieved successfully.",
      data: applications,
    });
  } catch (error) {
    console.error("Get rider applications error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve rider applications.",
    });
  }
};

export const getRiderApplicationByIdController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const application = await getRiderApplicationById(
      req.params.id as string,
    );

    res.status(200).json({
      success: true,
      message: "Rider application retrieved successfully.",
      data: application,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to retrieve rider application.";

    const statusCode =
      message === "Rider application not found."
        ? 404
        : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
