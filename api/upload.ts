import { put } from "@vercel/blob";
import { nanoid } from "nanoid";
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { image } = req.body as { image: string };
    if (!image) {
      return res.status(400).json({ error: "Missing image data" });
    }

    // Strip data URL prefix if present
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const id = nanoid(10);
    const { url } = await put(`puzzles/${id}.jpg`, buffer, {
      access: "public",
      contentType: "image/jpeg",
    });

    return res.status(200).json({ id, url });
  } catch (err) {
    console.error("Upload error:", err);
    return res.status(500).json({ error: "Upload failed" });
  }
}
