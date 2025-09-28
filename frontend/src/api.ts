const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export async function processImage(file: File, mode: "local" | "cloud") {
  const fd = new FormData();
  fd.append("image", file);
  const res = await fetch(`${API_BASE}/api/process?mode=${mode}`, {
    method: "POST",
    body: fd
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
