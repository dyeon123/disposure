import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 4000;

app.get("/api/v1/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend server is running",
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});