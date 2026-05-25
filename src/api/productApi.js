import axios from "axios";

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

export const getProducts = async () => {
  const response = await API.get("/products");
  return response.data;
};

export const getSingleProduct = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

export const createProduct = async (payload) => {
  const response = await API.post("/products", payload);
  return response.data;
};

export const updateProduct = async (id, payload) => {
  const response = await API.put(`/products/${id}`, payload);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};