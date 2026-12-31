
import { randomUUID } from "node:crypto";
import prisma from "../config/database.js";
import {
  uploadRiderDocument,
  type RiderDocumentType,
} from "./rider-document.service.js";
import supabase from "../config/supabase.js";
import { env } from "../config/env.js";


interface CreateRiderApplicationData {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  vehicleType: "BICYCLE" | "MOTORCYCLE" | "CAR";
  vehicleDescription?: string;
}

interface UploadedFile {
  buffer: Buffer;
  mimetype: string;
  size: number;
}

interface RiderApplicationFiles {
  profileImage?: UploadedFile;
  identityDocument?: UploadedFile;
  licenseDocument?: UploadedFile;
  vehicleDocument?: UploadedFile;
}

export const createRiderApplication = async (
  data: CreateRiderApplicationData,
  files: RiderApplicationFiles,
) => {
  const phone = data.phone.trim();

  // 1. Check whether a user account already uses this phone.
  const existingUser = await prisma.user.findUnique({
    where: { phone },
  });

  if (existingUser) {
    throw new Error(
      "This phone number is already registered to an account.",
    );
  }

  // 2. Check whether a rider application already uses this phone.
  const existingApplication =
    await prisma.riderApplication.findFirst({
      where: { phone },
    });

  if (existingApplication) {
    throw new Error(
      "A rider application with this phone number already exists.",
    );
  }

  // 3. Validate required uploaded files.
  if (!files.profileImage) {
    throw new Error("Profile image is required.");
  }

  if (!files.identityDocument) {
    throw new Error("Identity document is required.");
  }

  const isMotorizedVehicle =
    data.vehicleType === "MOTORCYCLE" ||
    data.vehicleType === "CAR";

  if (isMotorizedVehicle && !files.licenseDocument) {
    throw new Error("Driving license is required.");
  }

  if (isMotorizedVehicle && !files.vehicleDocument) {
    throw new Error("Vehicle document is required.");
  }

  // 4. Generate a unique folder for this application.
  const applicationFolder = randomUUID();
  const uploadedPaths: string[] = [];

  const uploadFile = async (
    file: UploadedFile,
    documentType: RiderDocumentType,
  ) => {
    const path = await uploadRiderDocument({
      file: file.buffer,
      mimeType: file.mimetype,
      fileSize: file.size,
      applicationFolder,
      documentType,
    });

    uploadedPaths.push(path);
    return path;
  };

  try {
    // 5. Upload profile image and documents.
    const profileImageUrl = await uploadFile(
      files.profileImage,
      "profile",
    );

    const identityDocumentUrl = await uploadFile(
      files.identityDocument,
      "identity",
    );

    const licenseDocumentUrl = files.licenseDocument
      ? await uploadFile(files.licenseDocument, "license")
      : null;

    const vehicleDocumentUrl = files.vehicleDocument
      ? await uploadFile(files.vehicleDocument, "vehicle")
      : null;

    // 6. Save the application.
    const application = await prisma.riderApplication.create({
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone,
        email: data.email?.trim() || null,
        vehicleType: data.vehicleType,
        vehicleDescription:
          data.vehicleDescription?.trim() || null,

        profileImageUrl,
        identityDocumentUrl,
        licenseDocumentUrl,
        vehicleDocumentUrl,

        status: "PENDING",
      },
    });

    return application;
  } catch (error) {
  // Clean up uploaded files if application creation fails.
if (uploadedPaths.length > 0) {
  const profilePaths = uploadedPaths.filter((path) =>
    path.includes("/profile-"),
  );

  const documentPaths = uploadedPaths.filter(
    (path) => !path.includes("/profile-"),
  );

  if (profilePaths.length > 0) {
    const { error: profileCleanupError } =
      await supabase.storage
        .from("rider-profiles")
        .remove(profilePaths);

    if (profileCleanupError) {
      console.error(
        "Failed to clean up profile images:",
        profileCleanupError.message,
      );
    }
  }

  if (documentPaths.length > 0) {
    const { error: documentCleanupError } =
      await supabase.storage
        .from(env.supabaseRiderBucket)
        .remove(documentPaths);

    if (documentCleanupError) {
      console.error(
        "Failed to clean up rider documents:",
        documentCleanupError.message,
      );
    }
  }
}

throw error;  
  }
};
