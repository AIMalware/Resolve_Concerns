import "dotenv/config"; // ✅ Must be FIRST — loads .env before any other imports run
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import grievanceRoutes from "./routes/grievanceRoutes.js";
import opportunityRoutes from "./routes/opportunityRoutes.js";

// Import DB connection
import { connectDB } from "./config/db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Middleware
app.use(express.json()); // Allow JSON body parsing
app.use(cookieParser()); // Parse cookies

// Define which origins are allowed to talk to your API
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
  "http://[::1]:5173",
  "http://[::1]:5174",
  "http://[::1]:5175",
  "https://resolve-concerns.vercel.app",
  process.env.CLIENT_URL,
];

// CORS Configuration
app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true, // Allow cookies to be sent
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Serve uploaded evidence images as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Basic Route for Testing
app.get("/", (req, res) => {
  res.json({ message: "🚀 API is running..." });
});

app.use("/auth", authRoutes);
app.use("/grievances", grievanceRoutes);
app.use("/opportunities", opportunityRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(
    `🟢 Server running in ${process.env.NODE_ENV} mode on port ${PORT}...🚀`
  );
});
