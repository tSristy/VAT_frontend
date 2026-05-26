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

export async function fetchBranches() {
  const response = await fetch(`${API_BASE_URL}/branches`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function fetchBranchById(id) {
  const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function createBranch(payload) {
  const response = await fetch(`${API_BASE_URL}/branches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function updateBranch(id, payload) {
  const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function deleteBranch(id) {
  const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
}

