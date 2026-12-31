
import multer from "multer";

const storage = multer.memoryStorage();

const DOCUMENT_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

const PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
];

const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  callback,
) => {
  if (
    file.fieldname === "profileImage" &&
    !PROFILE_IMAGE_TYPES.includes(file.mimetype)
  ) {
    callback(
      new Error("Profile image must be JPG or PNG"),
    );
    return;
  }

  if (
    file.fieldname !== "profileImage" &&
    !DOCUMENT_TYPES.includes(file.mimetype)
  ) {
    callback(
      new Error("Documents must be PDF, JPG, or PNG"),
    );
    return;
  }

  callback(null, true);
};

export const uploadRiderDocuments = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 4,
  },
}).fields([
  { name: "profileImage", maxCount: 1 },
  { name: "identityDocument", maxCount: 1 },
  { name: "licenseDocument", maxCount: 1 },
  { name: "vehicleDocument", maxCount: 1 },
]);
