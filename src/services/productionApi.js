import { api } from "../utils/api.service";

export async function getProductions() {
  const res = await api.get("/productions");

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function getSingleProduction(id) {
  const res = await api.get(`/productions/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createProduction(data) {
  const res = await api.post("/productions", data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateProduction(id, data) {
  const res = await api.put(`/productions/${id}`, data);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteProduction(id) {
  const res = await api.delete(`/productions/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}
