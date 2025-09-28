import fetch from "node-fetch";
import FormData from "form-data";
import fs from "node:fs";
import { ProcessResult, ViewKind } from "../types.js";

const VIEW_CONFIG: Array<{ kind: ViewKind; azimuth: number; elevation: number; zoom?: number }> = [
  { kind: "wide", azimuth: 0, elevation: 0, zoom: 0.9 },
  { kind: "medium", azimuth: 0, elevation: 0, zoom: 1.2 },
  { kind: "closeup", azimuth: 0, elevation: 0, zoom: 1.6 },
  { kind: "side", azimuth: 35, elevation: 0 },
  { kind: "overhead", azimuth: 0, elevation: 60 }
];

export async function generateCloudVariants(
  inputPath: string,
  baseUrl: string,
  model: string,
  token: string
): Promise<ProcessResult[]> {
  const results: ProcessResult[] = [];
  for (const view of VIEW_CONFIG) {
    const fileStream = fs.createReadStream(inputPath);

    const form = new FormData();
    form.append("image", fileStream);
    form.append("azimuth", String(view.azimuth));
    form.append("elevation", String(view.elevation));
    if (view.zoom) form.append("zoom", String(view.zoom));
    form.append("model", model);

    const res = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: { Authorization: `Token ${token}` },
      body: form as any
    });

    if (!res.ok) throw new Error(`Cloud inference failed: ${res.status}`);
    const json: any = await res.json();

    const url = json?.output?.[0] ?? json?.output;
    if (!url) throw new Error("No se recibió output en la inferencia cloud");

    results.push({ kind: view.kind, fileName: `cloud-${view.kind}.jpg`, url });
  }
  return results;
}
