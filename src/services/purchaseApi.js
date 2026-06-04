import { api } from "../utils/api.service";

export async function getPurchases(transactionType = "") {
  const query = transactionType
    ? `?transactionType=${encodeURIComponent(transactionType)}`
    : "";

  const res = await api.get(`/purchases${query}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function getSinglePurchase(id) {
  const res = await api.get(`/purchases/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createPurchase(data) {
  const res = await api.post("/purchases", data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updatePurchase(id, data) {
  const res = await api.put(`/purchases/${id}`, data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deletePurchase(id) {
  const res = await api.delete(`/purchases/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}