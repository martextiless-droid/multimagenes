import sharp from "sharp";
import path from "node:path";
import { v4 as uuidv4 } from "uuid";
import { ProcessResult, ViewKind } from "../types.js";

const OUT_DIR = path.resolve("uploads");

export async function generateLocalVariants(
  inputPath: string,
  baseUrl: string
): Promise<ProcessResult[]> {
  const img = sharp(inputPath);
  const meta = await img.metadata();
  const width = meta.width ?? 1024;
  const height = meta.height ?? 1024;

  async function saveVariant(sh: sharp.Sharp, kind: ViewKind): Promise<ProcessResult> {
    const id = uuidv4();
    const fileName = `${id}-${kind}.jpg`;
    const outPath = path.join(OUT_DIR, fileName);
    await sh.jpeg({ quality: 92 }).toFile(outPath);
    return { kind, fileName, url: `${baseUrl}/uploads/${fileName}` };
  }

  const wide = await saveVariant(
    img.resize(Math.round(width * 0.95)),
    "wide"
  );

  const mediumCrop = await img.clone().extract({
    left: Math.round(width * 0.15),
    top: Math.round(height * 0.15),
    width: Math.round(width * 0.7),
    height: Math.round(height * 0.7)
  });
  const medium = await saveVariant(mediumCrop.resize(width), "medium");

  const closeCrop = await img.clone().extract({
    left: Math.round(width * 0.3),
    top: Math.round(height * 0.3),
    width: Math.round(width * 0.4),
    height: Math.round(height * 0.4)
  });
  const closeup = await saveVariant(closeCrop.resize(width), "closeup");

  const sidePerspective = await img
    .clone()
    .affine([[1, -0.15], [0, 1]], { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ left: Math.round(width * 0.12), background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const side = await saveVariant(
    sidePerspective.resize(width).flatten({ background: { r: 0, g: 0, b: 0 } }),
    "side"
  );

  const overheadPerspective = await img
    .clone()
    .affine([[1, 0], [0.2, 1]], { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: Math.round(height * 0.1), background: { r: 0, g: 0, b: 0, alpha: 0 } });
  const overhead = await saveVariant(
    overheadPerspective.resize(width).flatten({ background: { r: 0, g: 0, b: 0 } }),
    "overhead"
  );

  return [wide, medium, closeup, side, overhead];
}
