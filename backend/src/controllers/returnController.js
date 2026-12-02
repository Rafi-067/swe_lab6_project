const prisma = require("../config/db");

async function createReturnRequest(req, res) {
	const { orderId, reason } = req.body;

	if (!orderId || !reason) {
		return res.status(400).json({ message: "orderId and reason are required" });
	}

	const order = await prisma.order.findUnique({ where: { id: orderId } });
	if (!order) {
		return res.status(404).json({ message: "Order not found" });
	}

	if (order.userId !== req.user.id) {
		return res.status(403).json({ message: "Not authorized to create return for this order" });
	}

	if (order.status !== "DELIVERED") {
		return res.status(400).json({ message: "Only delivered orders can be returned" });
	}

	const existingReturn = await prisma.returnRequest.findUnique({
		where: { orderId }
	});

	if (existingReturn) {
		return res.status(409).json({ message: "Return request already exists for this order" });
	}

	const createdReturn = await prisma.returnRequest.create({
		data: {
			orderId,
			reason
		},
		include: {
			order: true
		}
	});

	return res.status(201).json({
		message: "Return request created",
		returnRequest: createdReturn
	});
}

async function getMyReturns(req, res) {
	const returnRequests = await prisma.returnRequest.findMany({
		where: { order: { userId: req.user.id } },
		include: {
			order: true
		},
		orderBy: {
			id: "desc"
		}
	});

	return res.json({ returnRequests });
}

module.exports = {
	createReturnRequest,
	getMyReturns
};
