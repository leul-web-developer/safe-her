import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { environment } from "./config/environment.js";
import { errorHandler } from "./middleware/error-handler.js";
import { apiRateLimiter } from "./middleware/rate-limiter.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { usersRouter } from "./modules/users/users.routes.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: environment.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(environment.API_PREFIX, apiRateLimiter);

app.get(`${environment.API_PREFIX}/health`, (_request, response) => {
  response.status(200).json({
    data: {
      status: "ok",
      service: "safeher-api",
    },
  });
});

app.use(`${environment.API_PREFIX}/auth`, authRouter);
app.use(`${environment.API_PREFIX}/users`, usersRouter);

app.use((_request, response) => {
  response.status(404).json({
    error: { code: "NOT_FOUND", message: "The requested resource was not found." },
  });
});

app.use(errorHandler);
