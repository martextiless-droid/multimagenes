import { useState } from "react";
import { processImage } from "./api";

type Result = { kind: string; url: string };

export default function App() {
  const [mode, setMode] = useState<"local" | "cloud">("local");
  const [dragging, setDragging] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  async function handleFile(file: File) {
    try {
      setLoading(true);
      setError(null);
      const { results } = await processImage(file, mode);
      setResults(results);
    } catch (err: any) {
      setError(err.message || "Error procesando imagen");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 24,
      padding: 24,
      fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Inter, sans-serif"
    }}>
      <h1 style={{ marginTop: 8 }}>Multi‑View Camera</h1>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <label>
          <input
            type="radio"
            name="mode"
            value="local"
            checked={mode === "local"}
            onChange={() => setMode("local")}
          /> Local (MVP)
        </label>
        <label>
          <input
            type="radio"
            name="mode"
            value="cloud"
            checked={mode === "cloud"}
            onChange={() => setMode("cloud")}
          /> Cloud (NVS)
        </label>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        style={{
          width: 520,
          height: 220,
          border: `2px dashed ${dragging ? "#0d6efd" : "#999"}`,
          borderRadius: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: dragging ? "#f0f7ff" : "#fafafa"
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p style={{ margin: 0, fontWeight: 700 }}>Arrastra y suelta una imagen aquí</p>
          <p style={{ marginTop: 6, color: "#666" }}>o haz clic para seleccionar</p>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
        </div>
      </div>

      {loading && <p>Procesando…</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      {results.length > 0 && (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          width: "100%",
          maxWidth: 1100
        }}>
          {results.map((r) => (
            <div key={r.kind} style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}>
              <img src={r.url} alt={r.kind} style={{ width: "100%", display: "block" }} />
              <div style={{ padding: 8, fontWeight: 600, textTransform: "capitalize" }}>{r.kind}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
