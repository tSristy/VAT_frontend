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

export async function fetchCompanies() {
  const response = await fetch(`${API_BASE_URL}/companies`, {
    cache: "no-store",
  });
  return parseResponse(response);
}

export async function fetchCompanyById(id) {
  const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
    cache: "no-store",
  });
  return parseResponse(response);
}

export async function createCompany(payload) {
  const response = await fetch(`${API_BASE_URL}/companies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function updateCompany(id, payload) {
  const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseResponse(response);
}

export async function deleteCompany(id) {
  const response = await fetch(`${API_BASE_URL}/companies/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
}

