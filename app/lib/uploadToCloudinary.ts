import cloudinary from "../utils/cloudinary";

export async function uploadToCloudinary(
  buffer: Buffer,
  folder = "resource-saver"
): Promise<{ url: string, public_id: string }>{
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve({ url: result.secure_url, public_id: result.public_id });
      }
    );
    stream.end(buffer);
  });
}