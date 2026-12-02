import api from "./api";

export async function createOrder(payload) {
	const { data } = await api.post("/orders", payload);
	return data;
}

export async function fetchMyOrders() {
	const { data } = await api.get("/orders");
	return data;
}

export async function fetchOrderById(orderId) {
	const { data } = await api.get(`/orders/${orderId}`);
	return data;
}

