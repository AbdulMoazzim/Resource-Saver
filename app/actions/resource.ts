
"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "../lib/auth";
import { Category, Resource } from "../generated/prisma";
import cloudinary from "../utils/cloudinary";
import { uploadToCloudinary } from "../lib/uploadToCloudinary";

type ActionResult<T = null> =
  | { success: true; data: T }
  | { success: false; message: string };

// GET all resources — use in Server Components directly, no action needed
export async function getAllResources(): Promise<ActionResult<Resource[]>> {
  try {
    const resources = await prisma.resource.findMany({
      orderBy: { created_at: "desc" },
    });
    return { success: true, data: resources };
  } catch {
    return { success: false, message: "Server Error Occurred" };
  }
}

// GET by ID
export async function getResourceById(id: number): Promise<ActionResult<Resource>> {
  try {
    if (isNaN(id)) return { success: false, message: "Invalid ID" };

    const resource = await prisma.resource.findFirst({ where: { id } });
    if (!resource) return { success: false, message: "Resource not found" };

    return { success: true, data: resource };
  } catch {
    return { success: false, message: "Server Error Occurred" };
  }
}

// DELETE by ID
export async function deleteResourceById(
  id: number
): Promise<ActionResult<null>> {
  try {
    if (isNaN(id)) return { success: false, message: "Invalid ID" };

    const existing = await prisma.resource.findFirst({ where: { id } });
    if (!existing) return { success: false, message: "Resource not found" };

    if (existing.thumbnail_id) {
      await cloudinary.uploader.destroy(existing.thumbnail_id);
    }

    await prisma.resource.delete({ where: { id } });
    revalidatePath("/resources");
    return { success: true, data: null };
  } catch {
    return { success: false, message: "Server Error Occurred" };
  }
}

// CREATE — accepts FormData (works with <form action={...}>)
export async function createResource(
  userId: string,
  formData: FormData
): Promise<ActionResult<Resource>> {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;
    const expected_date = formData.get("expected_date") as string | null;
    const file = formData.get("thumbnail") as File | null;

    if (!title || !description || !category || !userId) {
      return {
        success: false,
        message: "title, description, category, userId are required",
      };
    }

    if (!Object.values(Category).includes(category as Category)) {
      return {
        success: false,
        message: `category must be one of: ${Object.values(Category).join(", ")}`,
      };
    }

    let thumbnail_url: string | undefined;
    let thumbnail_id: string | undefined;

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploaded = await uploadToCloudinary(buffer);
      thumbnail_url = uploaded.url;
      thumbnail_id = uploaded.public_id;
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description,
        category: category as Category,
        expected_date: expected_date ? new Date(expected_date) : null,
        ...(thumbnail_url !== undefined && { thumbnail_url }),
        ...(thumbnail_id !== undefined && { thumbnail_id }),
        user: { connect: { id: userId } },
      },
    });

    revalidatePath("/resources");
    return { success: true, data: resource };
  } catch {
    return { success: false, message: "Server Error Occurred" };
  }
}

// UPDATE
export async function updateResource(
  id: number,
  formData: FormData
): Promise<ActionResult<Resource>> {
  try {
    if (isNaN(id)) return { success: false, message: "Invalid ID" };

    const existing = await prisma.resource.findFirst({ where: { id } });
    if (!existing) return { success: false, message: "Resource not found" };

    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const category = formData.get("category") as string | null;
    const expected_date = formData.get("expected_date") as string | null;
    const file = formData.get("thumbnail") as File | null;

    if (category && !Object.values(Category).includes(category as Category)) {
      return {
        success: false,
        message: `category must be one of: ${Object.values(Category).join(", ")}`,
      };
    }

    let thumbnail_url = existing.thumbnail_url ?? undefined;
    let thumbnail_id = existing.thumbnail_id ?? undefined;

    if (file && file.size > 0) {
      if (existing.thumbnail_id) {
        await cloudinary.uploader.destroy(existing.thumbnail_id);
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploaded = await uploadToCloudinary(buffer);
      thumbnail_url = uploaded.url;
      thumbnail_id = uploaded.public_id;
    }

    const updated = await prisma.resource.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(category && { category: category as Category }),
        ...(expected_date && { expected_date: new Date(expected_date) }),
        thumbnail_url,
        thumbnail_id,
      },
    });

    revalidatePath("/resources");
    revalidatePath(`/resources/${id}`);
    return { success: true, data: updated };
  } catch {
    return { success: false, message: "Server Error Occurred" };
  }
}