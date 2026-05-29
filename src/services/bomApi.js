import { api } from '../utils/api.service'

export const getBoms = async () => {

  const res = await api.get('/boms')

  if (!res.success) {
    throw new Error(res.message)
  }

  return res.data
}

export const getSingleBom = async (id) => {

  const res = await api.get(`/boms/${id}`)

  if (!res.success) {
    throw new Error(res.message)
  }

  return res.data
}

export const createBom = async (data) => {

  const res = await api.post('/boms', data)

  if (!res.success) {
    throw new Error(res.message)
  }

  return res.data
}

export const updateBom = async (id, data) => {

  const res = await api.put(
    `/boms/${id}`,
    data
  )

  if (!res.success) {
    throw new Error(res.message)
  }

  return res.data
}

export const deleteBom = async (id) => {

  const res = await api.delete(
    `/boms/${id}`
  )

  if (!res.success) {
    throw new Error(res.message)
  }

  return res.data
}