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

export async function fetchSuppliers() {
  const response = await fetch(`${API_BASE_URL}/suppliers`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function fetchSupplierById(id) {
  const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function createSupplier(payload) {
  const response = await fetch(`${API_BASE_URL}/suppliers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function updateSupplier(id, payload) {
  const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function deleteSupplier(id) {
  const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
}

