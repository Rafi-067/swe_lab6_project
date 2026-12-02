import api from "./api";

export async function fetchMyReturns() {
  const { data } = await api.get("/returns");
  return data;
}

export async function createReturnRequest(payload) {
  const { data } = await api.post("/returns", payload);
  return data;
}

