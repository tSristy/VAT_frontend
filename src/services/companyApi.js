import { api } from '../utils/api.service'

// GET
export async function fetchCompanies({
  page = 1,
  limit = 10,
  search = ''
} = {}) {

  const response = await api.get('/companies', {

    pagination: {
      page,
      limit
    },

    sorting: {
      sortBy: 'createdAt',
      sortOrder: 'desc'
    },

    params: {
      search
    }
  })

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function fetchCompanyById(id) {

  const response = await api.get(
    `/companies/${id}`,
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

export async function createCompany(payload) {

  const response = await api.post(
    '/companies',
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function updateCompany(
  id,
  payload
) {

  const response = await api.put(
    `/companies/${id}`,
    payload
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}

export async function deleteCompany(id) {

  const response = await api.delete(
    `/companies/${id}`
  )

  if (!response.success) {
    throw new Error(response.message)
  }

  return response.data
}
