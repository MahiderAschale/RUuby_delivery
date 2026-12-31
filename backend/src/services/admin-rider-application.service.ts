
import prisma from "../config/database.js";
import {
  createRiderDocumentSignedUrl,
} from "./rider-document.service.js";

export const getRiderApplications = async () => {
  return prisma.riderApplication.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      phone: true,
      email: true,
      vehicleType: true,
      vehicleDescription: true,
      profileImageUrl: true,
      status: true,
      createdAt: true,
    },
  });
};

export const getRiderApplicationById = async (
  applicationId: string,
) => {
  const application = await prisma.riderApplication.findUnique({
    where: {
      id: applicationId,
    },
  });

  if (!application) {
    throw new Error("Rider application not found.");
  }

  const [
    identityDocumentUrl,
    licenseDocumentUrl,
    vehicleDocumentUrl,
  ] = await Promise.all([
    createRiderDocumentSignedUrl(
      application.identityDocumentUrl,
    ),

    application.licenseDocumentUrl
      ? createRiderDocumentSignedUrl(
          application.licenseDocumentUrl,
        )
      : Promise.resolve(null),

    application.vehicleDocumentUrl
      ? createRiderDocumentSignedUrl(
          application.vehicleDocumentUrl,
        )
      : Promise.resolve(null),
  ]);

  return {
    ...application,
    documents: {
      profileImageUrl: application.profileImageUrl,
      identityDocumentUrl,
      licenseDocumentUrl,
      vehicleDocumentUrl,
    },
  };
};
