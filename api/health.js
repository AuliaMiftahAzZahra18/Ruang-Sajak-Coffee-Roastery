import { APP_CONFIG } from "../appConfig.js";

export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  return res.status(200).json({
    status: "ok",
    brand: APP_CONFIG.brandName,
    runtime: "vercel-serverless",
    timestamp: new Date().toISOString(),
  });
}
