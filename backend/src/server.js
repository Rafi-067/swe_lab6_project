const app = require("./app");
const prisma = require("./config/db");

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
	console.log(`Backend server running on http://localhost:${PORT}`);
});

async function shutdown(signal) {
	console.log(`${signal} received. Shutting down server...`);
	server.close(async () => {
		await prisma.$disconnect();
		process.exit(0);
	});
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
