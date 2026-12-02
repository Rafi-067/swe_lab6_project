const bcrypt = require("bcryptjs");
const prisma = require("../config/db");
const generateToken = require("../utils/generateToken");

async function signup(req, res) {
	const { name, email, password, address, phone } = req.body;
	const normalizedName = String(name || "").trim();
	const normalizedEmail = String(email || "").trim().toLowerCase();
	const normalizedPassword = String(password || "");
	const normalizedAddress = String(address || "").trim();
	const normalizedPhone = String(phone || "").trim();

	if (!normalizedName || !normalizedEmail || !normalizedPassword) {
		return res.status(400).json({ message: "Name, email and password are required" });
	}

	const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
	if (existingUser) {
		return res.status(409).json({ message: "Email already registered" });
	}

	const hashedPassword = await bcrypt.hash(normalizedPassword, 10);
	const user = await prisma.user.create({
		data: {
			name: normalizedName,
			email: normalizedEmail,
			password: hashedPassword,
			address: normalizedAddress || null,
			phone: normalizedPhone || null
		}
	});

	const token = generateToken(user.id);

	return res.status(201).json({
		message: "Signup successful",
		token,
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			address: user.address,
			phone: user.phone
		}
	});
}

async function login(req, res) {
	const { email, password } = req.body;
	const normalizedEmail = String(email || "").trim().toLowerCase();
	const normalizedPassword = String(password || "");

	if (!normalizedEmail || !normalizedPassword) {
		return res.status(400).json({ message: "Email and password are required" });
	}

	const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
	if (!user) {
		return res.status(401).json({ message: "Invalid email or password" });
	}

	if (user.isBlocked) {
		return res.status(403).json({ message: "Account is blocked. Please contact support." });
	}

	const isPasswordValid = await bcrypt.compare(normalizedPassword, user.password);
	if (!isPasswordValid) {
		return res.status(401).json({ message: "Invalid email or password" });
	}

	const token = generateToken(user.id);

	return res.json({
		message: "Login successful",
		token,
		user: {
			id: user.id,
			name: user.name,
			email: user.email,
			address: user.address,
			phone: user.phone
		}
	});
}

function logout(req, res) {
	return res.json({ message: "Logout successful" });
}

function getMe(req, res) {
	return res.json({ user: req.user });
}

async function updateProfile(req, res) {
	const { name, address, phone } = req.body;

	const updatedUser = await prisma.user.update({
		where: { id: req.user.id },
		data: {
			name: name ?? req.user.name,
			address: address ?? req.user.address,
			phone: phone ?? req.user.phone
		},
		select: {
			id: true,
			name: true,
			email: true,
			address: true,
			phone: true
		}
	});

	return res.json({ message: "Profile updated", user: updatedUser });
}

async function forgotPassword(req, res) {
	const { email } = req.body;
	const normalizedEmail = String(email || "").trim().toLowerCase();

	if (!normalizedEmail) {
		return res.status(400).json({ message: "Email is required" });
	}

	const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
	if (!user) {
		// Don't reveal if email exists for security
		return res.json({ message: "If email exists, a password reset link has been sent" });
	}

	// Generate a random reset token (6-8 character code)
	const resetToken = Math.random().toString(36).substring(2, 10).toUpperCase();
	const resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

	await prisma.user.update({
		where: { id: user.id },
		data: {
			passwordResetToken: resetToken,
			passwordResetExpires: resetTokenExpires
		}
	});

	// In production, send email here. For now, we return the token in response (dev only)
	return res.json({
		message: "Password reset code sent to email",
		resetToken: process.env.NODE_ENV === "production" ? undefined : resetToken // dev only
	});
}

async function resetPassword(req, res) {
	const { email, resetToken, newPassword } = req.body;
	const normalizedEmail = String(email || "").trim().toLowerCase();
	const normalizedToken = String(resetToken || "").trim().toUpperCase();
	const normalizedPassword = String(newPassword || "");

	if (!normalizedEmail || !normalizedToken || !normalizedPassword) {
		return res.status(400).json({ message: "Email, reset token, and new password are required" });
	}

	const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
	if (!user) {
		return res.status(401).json({ message: "Invalid email or reset token" });
	}

	if (!user.passwordResetToken || user.passwordResetToken !== normalizedToken) {
		return res.status(401).json({ message: "Invalid or expired reset token" });
	}

	if (!user.passwordResetExpires || user.passwordResetExpires < new Date()) {
		return res.status(401).json({ message: "Reset token has expired" });
	}

	const hashedPassword = await bcrypt.hash(normalizedPassword, 10);

	await prisma.user.update({
		where: { id: user.id },
		data: {
			password: hashedPassword,
			passwordResetToken: null,
			passwordResetExpires: null
		}
	});

	return res.json({ message: "Password reset successful" });
}

module.exports = {
	signup,
	login,
	logout,
	getMe,
	updateProfile,
	forgotPassword,
	resetPassword
};
