import { api } from "../utils/api.service";

export async function fetchWarehouses() {
  const res = await api.get("/warehouses", {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function fetchWarehouseById(id) {
  const res = await api.get(`/warehouses/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createWarehouse(payload) {
  const res = await api.post("/warehouses", payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateWarehouse(id, payload) {
  const res = await api.put(`/warehouses/${id}`, payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteWarehouse(id) {
  const res = await api.delete(`/warehouses/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}