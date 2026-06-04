import { api } from "../utils/api.service";

export async function getSales(transactionType = "") {
  const query = transactionType
    ? `?transactionType=${encodeURIComponent(transactionType)}`
    : "";

  const res = await api.get(`/sales${query}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function getSingleSales(id) {
  const res = await api.get(`/sales/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createSales(data) {
  const res = await api.post("/sales", data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateSales(id, data) {
  const res = await api.put(`/sales/${id}`, data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteSales(id) {
  const res = await api.delete(`/sales/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}