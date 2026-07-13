import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth
export const login = (email, password) => api.post('/auth/login', { email, password });
export const registrar = (datos) => api.post('/auth/registrar', datos);
export const obtenerPerfil = () => api.get('/auth/perfil');
export const obtenerPropietarios = () => api.get('/auth/propietarios');

// Propiedades
export const obtenerPropiedades = (filtros) => api.get('/propiedades', { params: filtros });
export const obtenerPropiedad = (id) => api.get(`/propiedades/${id}`);
export const crearPropiedad = (datos) => api.post('/propiedades', datos);
export const actualizarPropiedad = (id, datos) => api.put(`/propiedades/${id}`, datos);
export const eliminarPropiedad = (id) => api.delete(`/propiedades/${id}`);
export const obtenerMisPropiedades = () => api.get('/propiedades/mis-propiedades');
export const adminObtenerPropiedades = () => api.get('/propiedades/admin');

// Fotografías
export const subirFotografia = (formData) => api.post('/fotografias', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const obtenerFotografias = (propiedadId) => api.get(`/fotografias/${propiedadId}`);
export const establecerPrincipal = (id) => api.put(`/fotografias/${id}/principal`);
export const eliminarFotografia = (id) => api.delete(`/fotografias/${id}`);

export default api;
