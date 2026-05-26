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

export async function fetchCustomers() {
  const response = await fetch(`${API_BASE_URL}/customers`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function fetchCustomerById(id) {
  const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function createCustomer(payload) {
  const response = await fetch(`${API_BASE_URL}/customers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function updateCustomer(id, payload) {
  const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function deleteCustomer(id) {
  const response = await fetch(`${API_BASE_URL}/customers/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
}

