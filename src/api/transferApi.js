import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

export const getTransfers = async () => {
  const res = await API.get('/transfers');
  return res.data;
};

export const getSingleTransfer = async (id) => {
  const res = await API.get(`/transfers/${id}`);
  return res.data;
};

export const createTransfer = async (data) => {
  const res = await API.post('/transfers', data);
  return res.data;
};

export const updateTransfer = async (id, data) => {
  const res = await API.put(`/transfers/${id}`, data);
  return res.data;
};

export const deleteTransfer = async (id) => {
  const res = await API.delete(`/transfers/${id}`);
  return res.data;
};