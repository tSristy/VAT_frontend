import { api } from '../utils/api.service'

export async function fetchBranches() {

  const response = await api.get(
    '/branches',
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

export async function fetchBranchById(id) {

  const response = await api.get(
    `/branches/${id}`,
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

export async function createBranch(payload) {

  const response = await api.post(
    '/branches',
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function updateBranch(
  id,
  payload
) {

  const response = await api.put(
    `/branches/${id}`,
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function deleteBranch(id) {

  const response = await api.delete(
    `/branches/${id}`
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}