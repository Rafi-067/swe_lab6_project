const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const { PrismaClient } = require("@prisma/client");
const path = require("path");

function resolveDatabaseUrl(url) {
	if (!url.startsWith("file:")) {
		return url;
	}

	const sqlitePath = url.slice("file:".length);

	if (!sqlitePath || sqlitePath === ":memory:" || path.isAbsolute(sqlitePath)) {
		return url;
	}

	const absolutePath = path.resolve(__dirname, "../../", sqlitePath);
	return `file:${absolutePath}`;
}

const databaseUrl = resolveDatabaseUrl(process.env.DATABASE_URL || "file:./prisma/dev.db");

const adapter = new PrismaBetterSqlite3({
	url: databaseUrl
});

const prisma = new PrismaClient({ adapter });

module.exports = prisma;
