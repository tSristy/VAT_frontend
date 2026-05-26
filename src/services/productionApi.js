import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

export const getProductions = async () => {
  const res = await API.get('/productions');
  return res.data;
};

export const getSingleProduction = async (id) => {
  const res = await API.get(`/productions/${id}`);
  return res.data;
};

export const createProduction = async (data) => {
  const res = await API.post('/productions', data);
  return res.data;
};

export const updateProduction = async (id, data) => {
  const res = await API.put(`/productions/${id}`, data);
  return res.data;
};

export const deleteProduction = async (id) => {
  const res = await API.delete(`/productions/${id}`);
  return res.data;
};