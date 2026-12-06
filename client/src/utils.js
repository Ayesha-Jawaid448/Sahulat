import api from './api';

export const AREAS = ['DHA', 'Clifton', 'Gulshan-e-Iqbal', 'North Nazimabad', 'PECHS', 'Bahadurabad'];
export const CATEGORIES = ['Home Services', 'Health', 'Tutoring'];

export const fmtDate = (d) => new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' });
export const pkr = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK')}`;

// What the provider can do next, per status
export const NEXT_ACTION = {
  Requested: ['Accepted', 'Accept job'],
  Accepted: ['On the way', 'I am on the way'],
  'On the way': ['In Progress', 'Start work'],
  'In Progress': ['Completed', 'Mark completed'],
};

// Documents are private, so fetch with the token and open as a blob
export async function openDoc(providerId, filename) {
  const r = await api.get(`/providers/${providerId}/documents/${filename}`, { responseType: 'blob' });
  window.open(URL.createObjectURL(r.data), '_blank');
}
