import { api } from '../utils/api.service'

export async function fetchCustomers() {

  const response = await api.get(
    '/customers',
    {
      headers: {
        'Cache-Control': 'no-store'
      }
    }
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function fetchCustomerById(id) {

  const response = await api.get(
    `/customers/${id}`,
    {
      headers: {
        'Cache-Control': 'no-store'
      }
    }
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function createCustomer(payload) {

  const response = await api.post(
    '/customers',
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function updateCustomer(
  id,
  payload
) {

  const response = await api.put(
    `/customers/${id}`,
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function deleteCustomer(id) {

  const response = await api.delete(
    `/customers/${id}`
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}