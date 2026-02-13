import { list } from "@vercel/blob";
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { id } = req.query;
  if (!id || typeof id !== "string") {
    return res.status(400).json({ error: "Missing id parameter" });
  }

  try {
    const { blobs } = await list({ prefix: `puzzles/${id}` });

    if (blobs.length === 0) {
      return res.status(404).json({ error: "Puzzle not found" });
    }

    return res.status(200).json({ url: blobs[0].url });
  } catch (err) {
    console.error("Lookup error:", err);
    return res.status(500).json({ error: "Lookup failed" });
  }
}
