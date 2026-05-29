import { api } from "../utils/api.service";

export async function fetchUsers() {
  const res = await api.get("/users", {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function fetchUserById(id) {
  const res = await api.get(`/users/${id}`, {
    headers: {
      "Cache-Control": "no-store",
    },
  });

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function createUser(payload) {
  const res = await api.post("/users", payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function updateUser(id, payload) {
  const res = await api.put(`/users/${id}`, payload);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}

export async function deleteUser(id) {
  const res = await api.delete(`/users/${id}`);

  if (!res.success) {
    throw new Error(res.message);
  }

  return res.data;
}
