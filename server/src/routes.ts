import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { generateLocalVariants } from "./pipeline/local.js";
import { generateCloudVariants } from "./pipeline/cloud.js";

const upload = multer({ dest: path.resolve("uploads") });
const router = Router();

router.post("/process", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No se adjuntó imagen" });
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const mode = (req.query.mode as string) || "local"; // local | cloud

    if (mode === "cloud") {
      const model = process.env.REPLICATE_MODEL || "stability-ai/zero123-xl";
      const token = process.env.REPLICATE_API_TOKEN || "";
      if (!token) return res.status(400).json({ error: "Falta REPLICATE_API_TOKEN en entorno" });
      const out = await generateCloudVariants(req.file.path, baseUrl, model, token);
      return res.json({ mode, results: out });
    }

    const out = await generateLocalVariants(req.file.path, baseUrl);
    return res.json({ mode: "local", results: out });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message || "Error interno" });
  }
});

export default router;
