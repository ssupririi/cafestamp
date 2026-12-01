import axios from 'axios';
import { supabase } from './supabase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to attach the current user's Supabase JWT token
const getAuthHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token
    ? { Authorization: `Bearer ${session.access_token}` }
    : {};
};

// Normalize photos array and keep photo_url in sync for backwards compatibility
const normalizeEntryPayload = (entryData = {}) => {
  const rawPhotos = Array.isArray(entryData.photos)
    ? entryData.photos
    : Array.isArray(entryData.photo_urls)
      ? entryData.photo_urls
      : entryData.photo_url
        ? [entryData.photo_url]
        : [];

  const photos = rawPhotos
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean);

  const photoUrl =
    typeof entryData.photo_url === 'string' && entryData.photo_url.trim()
      ? entryData.photo_url.trim()
      : photos[0] || '';

  const cafeName =
    typeof entryData.cafe_name === 'string' ? entryData.cafe_name.trim() : '';
  const neighborhood =
    typeof entryData.neighborhood === 'string' ? entryData.neighborhood.trim() : '';

  return {
    ...entryData,
    cafe_name: cafeName,
    neighborhood,
    cafe_id: undefined,
    photos,
    photo_url: photoUrl,
  };
};

export const getEntries = async () => {
  const headers = await getAuthHeaders();
  const response = await axios.get(`${API_BASE_URL}/entries`, { headers });
  return response.data;
};

export const createEntry = async (entryData) => {
  const headers = await getAuthHeaders();
  const payload = normalizeEntryPayload(entryData);
  const response = await axios.post(`${API_BASE_URL}/entries`, payload, { headers });
  return response.data;
};

export const updateEntry = async (id, entryData) => {
  const headers = await getAuthHeaders();
  const payload = normalizeEntryPayload(entryData);
  const response = await axios.put(`${API_BASE_URL}/entries/${id}`, payload, { headers });
  return response.data;
};

export const deleteEntry = async (id) => {
  const headers = await getAuthHeaders();
  const response = await axios.delete(`${API_BASE_URL}/entries/${id}`, { headers });
  return response.data;
};

export const errorMessage = (err) => {
  return err.response?.data?.error || err.message || 'Something went wrong.';
};
