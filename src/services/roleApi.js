import { api } from "../utils/api.service";

export async function fetchRoles() {
  const res = await api.get("/roles", {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function fetchRoleById(id) {
  const res = await api.get(`/roles/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createRole(payload) {
  const res = await api.post("/roles", payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateRole(id, payload) {
  const res = await api.put(`/roles/${id}`, payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteRole(id) {
  const res = await api.delete(`/roles/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}
