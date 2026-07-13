import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Registrar from './pages/Registrar';
import Propiedades from './pages/Propiedades';
import DetallePropiedad from './pages/DetallePropiedad';
import MisPropiedades from './pages/MisPropiedades';
import CrearPropiedad from './pages/CrearPropiedad';
import EditarPropiedad from './pages/EditarPropiedad';
import AdminPropiedades from './pages/AdminPropiedades';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<Propiedades />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registrar" element={<Registrar />} />
              <Route path="/propiedad/:id" element={<DetallePropiedad />} />
              <Route path="/mis-propiedades" element={<MisPropiedades />} />
              <Route path="/crear-propiedad" element={<CrearPropiedad />} />
              <Route path="/editar-propiedad/:id" element={<EditarPropiedad />} />
              <Route path="/admin/propiedades" element={<AdminPropiedades />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
