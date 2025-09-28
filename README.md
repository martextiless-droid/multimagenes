# 📸 Multi‑View Camera — Generador de ángulos desde una sola imagen

Sube una imagen por drag & drop y obtén automáticamente:
- Plano general (wide)
- Plano medio (medium)
- Primer plano (closeup)
- Plano lateral (side)
- Plano cenital (overhead)

Dos modos:
1) **Local (MVP)**: recortes y transformaciones 2.5D con `sharp` (sin APIs externas).
2) **Cloud (NVS)**: plantilla para integrar un proveedor tipo Replicate (modelos de novel view synthesis).

## Puesta en marcha rápida (Docker)
```bash
cp .env.example .env   # edita si usarás Cloud
docker compose up --build
```
Abre `http://localhost:5173` y arrastra una imagen.

## Estructura
```
cam-multiview/
├─ docker-compose.yml
├─ README.md
├─ .env.example
├─ server/
│  ├─ package.json
│  ├─ tsconfig.json
│  ├─ src/
│  │  ├─ index.ts
│  │  ├─ routes.ts
│  │  ├─ pipeline/
│  │  │  ├─ cloud.ts
│  │  │  └─ local.ts
│  │  └─ types.ts
│  └─ Dockerfile
└─ frontend/
   ├─ package.json
   ├─ tsconfig.json
   ├─ vite.config.ts
   ├─ index.html
   ├─ src/
   │  ├─ main.tsx
   │  ├─ App.tsx
   │  └─ api.ts
   └─ Dockerfile
```

## Variables de entorno
Copia `.env.example` a `.env`:
```env
NODE_ENV=production
PORT=4000
ALLOWED_ORIGIN=http://localhost:5173

# CLOUD (opcional)
CLOUD_PROVIDER=replicate
REPLICATE_API_TOKEN=
REPLICATE_MODEL=stability-ai/zero123-xl
```
Si usas **Cloud**, coloca tu `REPLICATE_API_TOKEN` y revisa el modelo disponible en tu proveedor.

## Notas
- El modo Local simula cambios de perspectiva; para previsualización rápida.
- Para NVS real, debes completar el flujo de `cloud.ts` con el endpoint/modelo que uses (polling de predicciones, etc.).
