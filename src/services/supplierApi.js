import { api } from "../utils/api.service";

export async function fetchSuppliers() {
  const res = await api.get("/suppliers", {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function fetchSupplierById(id) {
  const res = await api.get(`/suppliers/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createSupplier(payload) {
  const res = await api.post("/suppliers", payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateSupplier(id, payload) {
  const res = await api.put(`/suppliers/${id}`, payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteSupplier(id) {
  const res = await api.delete(`/suppliers/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}
