
import type { Request, Response } from "express";
import { createRiderApplication } from "../services/rider-application.service.js";

export const createRiderApplicationController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const files = req.files as
      | {
          [fieldname: string]: Express.Multer.File[];
        }
      | undefined;

    const application = await createRiderApplication(
      req.body,
      {
        profileImage: files?.profileImage?.[0],
        identityDocument: files?.identityDocument?.[0],
        licenseDocument: files?.licenseDocument?.[0],
        vehicleDocument: files?.vehicleDocument?.[0],
      },
    );

    res.status(201).json({
      success: true,
      message: "Rider application submitted successfully.",
      data: {
        id: application.id,
        firstName: application.firstName,
        lastName: application.lastName,
        status: application.status,
        createdAt: application.createdAt,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to submit rider application.";

    const statusCode =
      message.includes("already registered") ||
      message.includes("already exists")
        ? 409
        : 400;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
