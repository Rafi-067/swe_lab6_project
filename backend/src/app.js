require("dotenv").config();

const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const returnRoutes = require("./routes/returnRoutes");
const offerRoutes = require("./routes/offerRoutes");
const { notFound, errorHandler } = require("./middlewares/errorMiddleware");

const app = express();

const configuredOrigins = String(process.env.FRONTEND_URL || "")
	.split(",")
	.map((origin) => origin.trim())
	.filter(Boolean);

const allowedOrigins = new Set([
	"http://localhost:5173",
	"http://127.0.0.1:5173",
	...configuredOrigins
]);

function isLocalDevOrigin(origin) {
	try {
		const parsed = new URL(origin);
		const isLocalHost = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
		const hasPort = Boolean(parsed.port);
		return isLocalHost && hasPort;
	} catch {
		return false;
	}
}

app.use(
	cors({
		origin(origin, callback) {
			if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin(origin)) {
				return callback(null, true);
			}

			return callback(new Error("Origin not allowed by CORS"));
		},
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type", "Authorization"]
	})
);
app.use(express.json({ limit: "6mb" }));

app.get("/api/health", (req, res) => {
	res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/returns", returnRoutes);
app.use("/api/offers", offerRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
