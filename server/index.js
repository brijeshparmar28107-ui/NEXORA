require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const reelsRouter = require("./routes/reels");

const app = express();
const PORT = process.env.PORT || 5000;

/* ------------------------------------------------------------------ */
/*  CORS                                                               */
/* ------------------------------------------------------------------ */

const corsOrigin = process.env.CORS_ORIGIN || "*";
const corsOptions =
    corsOrigin === "*"
        ? { origin: true }
        : {
            origin: corsOrigin.split(",").map((s) => s.trim()),
            credentials: true,
        };

app.use(cors(corsOptions));

/* ------------------------------------------------------------------ */
/*  Body parsers                                                       */
/* ------------------------------------------------------------------ */

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

/* ------------------------------------------------------------------ */
/*  Ensure uploads dir exists                                          */
/* ------------------------------------------------------------------ */
/* Ensure generated reels directory exists */

const generatedDir = path.join(__dirname, "generated");

if (!fs.existsSync(generatedDir)) {
    fs.mkdirSync(generatedDir, { recursive: true });
}

/* ------------------------------------------------------------------ */
/*  Health check                                                       */
/* ------------------------------------------------------------------ */

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: "ok",
        service: "nexora-reel-backend",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
    });
});

/* ------------------------------------------------------------------ */
/*  Reels routes                                                       */
/* ------------------------------------------------------------------ */

app.use("/api/reels", reelsRouter);
// Serve generated reel videos
app.use("/generated", express.static(generatedDir));

/* ------------------------------------------------------------------ */
/*  404 handler                                                        */
/* ------------------------------------------------------------------ */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: "Endpoint not found.",
        code: "NOT_FOUND",
    });
});

/* ------------------------------------------------------------------ */
/*  Global error handler                                               */
/* ------------------------------------------------------------------ */

app.use((err, req, res, next) => {
    console.error("[global error]", err);
    res.status(500).json({
        success: false,
        error: "Internal server error.",
        code: "INTERNAL_ERROR",
    });
});

/* ------------------------------------------------------------------ */
/*  Start                                                              */
/* ------------------------------------------------------------------ */

app.listen(PORT, () => {
    console.log(`\n🚀 NEXORA Reel Backend running on http://localhost:${PORT}`);
    console.log(`   Health:  GET  http://localhost:${PORT}/api/health`);
    console.log(`   Upload:  POST http://localhost:${PORT}/api/reels/upload`);
    console.log(`   CORS:    ${corsOrigin}\n`);
});