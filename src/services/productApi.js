import { api } from "../utils/api.service";

export async function getProducts(){
    const res = await api.get('/products')

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function getSingleProduct(id){
    const res = await api.get(`/products/${id}`)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function createProduct(payload){
    const res = await api.post('/products', payload)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function updateProduct(id, payload){
    const res = await api.put(`/products/${id}`, payload)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }

  export async function deleteProduct(id){
    const res = await api.delete(`/products/${id}`)

    if (!res.success) {
      throw new Error(res.message)
    }

    return res.data
  }
