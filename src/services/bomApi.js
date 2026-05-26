import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

export const getBoms = async () => {
  const res = await API.get('/boms');
  return res.data;
};

export const getSingleBom = async (id) => {
  const res = await API.get(`/boms/${id}`);
  return res.data;
};

export const createBom = async (data) => {
  const res = await API.post('/boms', data);
  return res.data;
};

export const updateBom = async (id, data) => {
  const res = await API.put(`/boms/${id}`, data);
  return res.data;
};

export const deleteBom = async (id) => {
  const res = await API.delete(`/boms/${id}`);
  return res.data;
};