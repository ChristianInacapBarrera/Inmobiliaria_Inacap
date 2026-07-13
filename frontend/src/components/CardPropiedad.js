import React from 'react';
import { Link } from 'react-router-dom';

const CardPropiedad = ({ propiedad }) => {
  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(precio);
  };

  const imagenPlaceholder = 'https://via.placeholder.com/400x300?text=Sin+Imagen';

  return (
    <div className="card card-propiedad h-100">
      <img
        src={propiedad.imagen_principal ? `http://localhost:3000${propiedad.imagen_principal}` : imagenPlaceholder}
        className="card-img-top"
        alt={propiedad.titulo}
      />
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <span className={`badge ${propiedad.tipo === 'casa' ? 'bg-success' : propiedad.tipo === 'departamento' ? 'bg-primary' : 'bg-warning'}`}>
            {propiedad.tipo}
          </span>
          <span className="badge bg-secondary">{propiedad.estado}</span>
        </div>
        <h5 className="card-title">{propiedad.titulo}</h5>
        <p className="card-text text-muted small mb-2">
          <i className="bi bi-geo-alt me-1"></i>
          {propiedad.comuna}, {propiedad.sector || 'Sin sector'}
        </p>
        
        <div className="d-flex flex-wrap gap-3 mb-3">
          {propiedad.dormitorios > 0 && (
            <span className="text-muted">
              <i className="bi bi-door-open icon-caracteristica"></i>
              {propiedad.dormitorios} Dorm.
            </span>
          )}
          {propiedad.baños > 0 && (
            <span className="text-muted">
              <i className="bi bi-droplet icon-caracteristica"></i>
              {propiedad.baños} Baños
            </span>
          )}
          {propiedad.superficie_construida > 0 && (
            <span className="text-muted">
              <i className="bi bi-arrows-angle-expand icon-caracteristica"></i>
              {propiedad.superficie_construida} m²
            </span>
          )}
          {propiedad.estacionamientos > 0 && (
            <span className="text-muted">
              <i className="bi bi-car-front icon-caracteristica"></i>
              {propiedad.estacionamientos} Est.
            </span>
          )}
        </div>

        <div className="mt-auto">
          <span className="badge bg-dark badge-precio w-100">
            {formatearPrecio(propiedad.precio)}
          </span>
        </div>
      </div>
      <div className="card-footer bg-white border-0">
        <Link to={`/propiedad/${propiedad.id}`} className="btn btn-outline-primary w-100">
          Ver Detalles
        </Link>
      </div>
    </div>
  );
};

export default CardPropiedad;
