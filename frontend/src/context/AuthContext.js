import React, { createContext, useState, useContext, useEffect } from 'react';
import { login as loginApi, obtenerPerfil } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      cargarPerfil();
    } else {
      setCargando(false);
    }
  }, []);

  const cargarPerfil = async () => {
    try {
      const { data } = await obtenerPerfil();
      setUsuario(data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setCargando(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await loginApi(email, password);
    localStorage.setItem('token', data.token);
    setUsuario(data.usuario);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUsuario(null);
  };

  const esAdmin = () => usuario?.rol === 'admin';
  const esPropietario = () => usuario?.rol === 'propietario';

  return (
    <AuthContext.Provider value={{ usuario, login, logout, cargando, esAdmin, esPropietario }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
