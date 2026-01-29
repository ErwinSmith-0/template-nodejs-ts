import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import morganBody from "morgan-body";
import { connectDB } from "./config/db";
import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from 'swagger-ui-express';
import swaggerOptions from "./config/swagger";
import express, { Request, Response } from "express";
import { API_PREFIX } from "./config/environment";
import userRoutes from "./routes/user";
import adminRoutes from "./routes/admin";
import customerRoutes from "./routes/customer";
import vendorRoutes from "./routes/vendor";

dotenv.config();

const app = express();

connectDB();
app.get("/", (req: Request, res: Response) => {
  return res.json({ message: "Welcome to Rozz Fix api" });
});

const swaggerSpec = swaggerJSDoc(swaggerOptions);
// Middleware
app.use(express.json());
app.use(cors({ origin: "*" }));
app.use(morgan("dev"));
app.use("/public/uploads", express.static("./public/uploads"));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

morganBody(app, {
  prettify: true,
  logReqUserAgent: true,
  logReqDateTime: true,
});

// Routes
// User routes (auth and general)
app.use(`${API_PREFIX}/user`, userRoutes);
// Admin routes
app.use(`${API_PREFIX}/admin`, adminRoutes);
// Customer routes
app.use(`${API_PREFIX}/customer`, customerRoutes);
// Vendor routes
app.use(`${API_PREFIX}/vendor`, vendorRoutes);

export default app;
