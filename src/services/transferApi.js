import { api } from "../utils/api.service";

  export async function getTransfers() {
    const res = await api.get('/transfers')

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function getSingleTransfer(id) {
    const res = await api.get(`/transfers/${id}`)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function createTransfer(data){
    const res = await api.post('/transfers', data)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  updateTransfer: async (id, data) => {
    const res = await api.put(`/transfers/${id}`, data)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function deleteTransfer(id){
    const res = await api.delete(`/transfers/${id}`)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }
