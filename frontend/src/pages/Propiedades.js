import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import { obtenerPropiedades } from '../services/api';
import CardPropiedad from '../components/CardPropiedad';
import Filtros from '../components/Filtros';

const Propiedades = () => {
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtros, setFiltros] = useState({ tipo: '', comuna: '', sector: '' });

  useEffect(() => {
    cargarPropiedades();
  }, []);

  const cargarPropiedades = async (filtrosBusqueda = filtros) => {
    try {
      setCargando(true);
      const params = {};
      if (filtrosBusqueda.tipo) params.tipo = filtrosBusqueda.tipo;
      if (filtrosBusqueda.comuna) params.comuna = filtrosBusqueda.comuna;
      if (filtrosBusqueda.sector) params.sector = filtrosBusqueda.sector;

      const { data } = await obtenerPropiedades(params);
      setPropiedades(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las propiedades', 'error');
    } finally {
      setCargando(false);
    }
  };

  const handleFiltrar = (nuevosFiltros) => {
    const f = nuevosFiltros || filtros;
    cargarPropiedades(f);
  };

  return (
    <div className="container py-4">
      <div className="row mb-4">
        <div className="col">
          <h2>
            <i className="bi bi-building me-2"></i>
            Propiedades Disponibles
          </h2>
          <p className="text-muted">Encuentra tu próxima propiedad</p>
        </div>
      </div>

      <Filtros filtros={filtros} setFiltros={setFiltros} onFiltrar={handleFiltrar} />

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : propiedades.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="bi bi-info-circle me-2"></i>
          No se encontraron propiedades con los filtros seleccionados.
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {propiedades.map(propiedad => (
            <div className="col" key={propiedad.id}>
              <CardPropiedad propiedad={propiedad} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Propiedades;
