const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

async function parseResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || "Request failed";
    throw new Error(message);
  }

  return data;
}

export async function fetchRoles() {
  const response = await fetch(`${API_BASE_URL}/roles`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function fetchRoleById(id) {
  const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function createRole(payload) {
  const response = await fetch(`${API_BASE_URL}/roles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function updateRole(id, payload) {
  const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function deleteRole(id) {
  const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
}

