
const adminRoutes = require("./routes/adminRoutes");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const profileRoutes = require("./routes/profileRoutes");
const { getPublicStats } = require("./controllers/adminController");
const cors = require("cors");
const cookieParser = require("cookie-parser");

require("dotenv").config();

const db = require("./config/db");

const app = express();


const allowedOrigins = [
  process.env.CLIENT_URL?.replace(/\/$/, ""),
  "https://urban-saathi.vercel.app",
  "http://localhost:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.warn("Blocked CORS origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);


app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/profile", profileRoutes);

app.get("/api/stats", getPublicStats);

app.get("/", (req, res) => {
  res.json({
    message: "UrbanSathi API is running",
  });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT DATABASE() AS database_name"
    );

    res.json({
      message: "MySQL connection successful",
      database: rows[0].database_name,
    });
  } catch (error) {
    console.error("Database error:", error);

    res.status(500).json({
      message: "MySQL connection failed",
      error: error.message,
    });
  }
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`UrbanSathi server running on port ${PORT}`);
});
