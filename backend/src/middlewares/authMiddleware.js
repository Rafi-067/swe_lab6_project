const jwt = require("jsonwebtoken");
const prisma = require("../config/db");

async function protect(req, res, next) {
	try {
		const authHeader = req.headers.authorization;

		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			return res.status(401).json({ message: "Not authorized, token missing" });
		}

		const token = authHeader.split(" ")[1];
		const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");

		const user = await prisma.user.findUnique({
			where: { id: decoded.id },
			select: {
				id: true,
				name: true,
				email: true,
				isBlocked: true,
				address: true,
				phone: true
			}
		});

		if (!user) {
			return res.status(401).json({ message: "Not authorized, user not found" });
		}

		if (user.isBlocked) {
			return res.status(403).json({ message: "Account is blocked. Please contact support." });
		}

		req.user = user;
		next();
	} catch (error) {
		return res.status(401).json({ message: "Not authorized, token invalid" });
	}
}

module.exports = {
	protect
};
