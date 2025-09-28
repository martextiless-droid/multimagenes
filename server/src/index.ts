import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "node:path";
import dotenv from "dotenv";
import router from "./routes.js";

dotenv.config();

const app = express();
app.use(morgan("dev"));
app.use(express.json());
app.use(cors({ origin: process.env.ALLOWED_ORIGIN?.split(",") || true }));
app.use("/uploads", express.static(path.resolve("uploads")));
app.use("/api", router);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  console.log(`Server running on :${port}`);
});
