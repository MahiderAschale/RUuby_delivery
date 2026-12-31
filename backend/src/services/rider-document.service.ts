
import { randomUUID } from "node:crypto";
import supabase from "../config/supabase.js";
import { env } from "../config/env.js";

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export type RiderDocumentType =
  | "profile"
  | "identity"
  | "license"
  | "vehicle";

interface UploadRiderDocumentParams {
  file: Buffer;
  mimeType: string;
  fileSize: number;
  applicationFolder: string;
  documentType: RiderDocumentType;
}

export const uploadRiderDocument = async ({
  file,
  mimeType,
  fileSize,
  applicationFolder,
  documentType,
}: UploadRiderDocumentParams) => {
  if (!ALLOWED_FILE_TYPES.includes(mimeType)) {
    throw new Error("Unsupported document file type");
  }

  if (fileSize > MAX_FILE_SIZE) {
    throw new Error("Document must not exceed 5 MB");
  }

  if (
    documentType === "profile" &&
    mimeType === "application/pdf"
  ) {
    throw new Error("Profile image must be JPG or PNG");
  }

  const extension =
    mimeType === "application/pdf"
      ? "pdf"
      : mimeType === "image/jpeg"
        ? "jpg"
        : "png";

  const filePath =
    `${applicationFolder}/${documentType}-${randomUUID()}.${extension}`;

  const bucket =
    documentType === "profile"
      ? "rider-profiles"
      : env.supabaseRiderBucket;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Document upload failed: ${error.message}`);
  }

  if (documentType === "profile") {
    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  }

  return data.path;
};

export const createRiderDocumentSignedUrl = async (
  filePath: string,
) => {
  const { data, error } = await supabase.storage
    .from(env.supabaseRiderBucket)
    .createSignedUrl(filePath, 60 * 5);

  if (error) {
    throw new Error(`Could not access document: ${error.message}`);
  }

  return data.signedUrl;
};
