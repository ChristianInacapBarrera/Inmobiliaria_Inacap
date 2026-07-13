import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { obtenerPropiedad } from '../services/api';

const DetallePropiedad = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [propiedad, setPropiedad] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarPropiedad();
  }, [id]);

  const cargarPropiedad = async () => {
    try {
      setCargando(true);
      const { data } = await obtenerPropiedad(id);
      setPropiedad(data);
    } catch (error) {
      Swal.fire('Error', 'Propiedad no encontrada', 'error');
      navigate('/');
    } finally {
      setCargando(false);
    }
  };

  const formatearPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP'
    }).format(precio);
  };

  if (cargando) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!propiedad) return null;

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary mb-4" onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left me-2"></i>
        Volver
      </button>

      <div className="row">
        {/* Carrusel de imágenes */}
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-body p-0">
              {propiedad.fotografias && propiedad.fotografias.length > 0 ? (
                <div id="carouselPropiedad" className="carousel slide" data-bs-ride="carousel">
                  <div className="carousel-indicators">
                    {propiedad.fotografias.map((foto, index) => (
                      <button
                        key={foto.id}
                        type="button"
                        data-bs-target="#carouselPropiedad"
                        data-bs-slide-to={index}
                        className={index === 0 ? 'active' : ''}
                        aria-current={index === 0 ? 'true' : undefined}
                        aria-label={`Foto ${index + 1}`}
                      ></button>
                    ))}
                  </div>
                  <div className="carousel-inner">
                    {propiedad.fotografias.map((foto, index) => (
                      <div key={foto.id} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                        <img src={`http://localhost:3000${foto.url}`} className="d-block w-100" alt={`Foto ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                  {propiedad.fotografias.length > 1 && (
                    <>
                      <button className="carousel-control-prev" type="button" data-bs-target="#carouselPropiedad" data-bs-slide="prev">
                        <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Anterior</span>
                      </button>
                      <button className="carousel-control-next" type="button" data-bs-target="#carouselPropiedad" data-bs-slide="next">
                        <span className="carousel-control-next-icon" aria-hidden="true"></span>
                        <span className="visually-hidden">Siguiente</span>
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <img
                  src="https://via.placeholder.com/800x500?text=Sin+Imágenes"
                  className="d-block w-100"
                  alt="Sin imágenes"
                />
              )}
            </div>
          </div>
        </div>

        {/* Información de la propiedad */}
        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <span className={`badge ${propiedad.tipo === 'casa' ? 'bg-success' : propiedad.tipo === 'departamento' ? 'bg-primary' : 'bg-warning'}`}>
                  {propiedad.tipo}
                </span>
                <span className="badge bg-secondary">{propiedad.estado}</span>
              </div>
              <h2 className="card-title mb-2">{propiedad.titulo}</h2>
              <p className="text-muted mb-3">
                <i className="bi bi-geo-alt me-1"></i>
                {propiedad.direccion}, {propiedad.comuna}
                {propiedad.sector && `, ${propiedad.sector}`}
              </p>
              <h3 className="text-primary mb-4">{formatearPrecio(propiedad.precio)}</h3>
              
              <div className="row text-center g-3 mb-4">
                {propiedad.dormitorios > 0 && (
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="bi bi-door-open fs-4 text-primary"></i>
                      <div className="fw-bold">{propiedad.dormitorios}</div>
                      <small className="text-muted">Dormitorios</small>
                    </div>
                  </div>
                )}
                {propiedad.baños > 0 && (
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="bi bi-droplet fs-4 text-primary"></i>
                      <div className="fw-bold">{propiedad.baños}</div>
                      <small className="text-muted">Baños</small>
                    </div>
                  </div>
                )}
                {propiedad.estacionamientos > 0 && (
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="bi bi-car-front fs-4 text-primary"></i>
                      <div className="fw-bold">{propiedad.estacionamientos}</div>
                      <small className="text-muted">Estacionamientos</small>
                    </div>
                  </div>
                )}
                {propiedad.superficie > 0 && (
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="bi bi-grid fs-4 text-primary"></i>
                      <div className="fw-bold">{propiedad.superficie}</div>
                      <small className="text-muted">m² Terreno</small>
                    </div>
                  </div>
                )}
                {propiedad.superficie_construida > 0 && (
                  <div className="col-4">
                    <div className="border rounded p-2">
                      <i className="bi bi-arrows-angle-expand fs-4 text-primary"></i>
                      <div className="fw-bold">{propiedad.superficie_construida}</div>
                      <small className="text-muted">m² Construidos</small>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Contacto */}
          <div className="card">
            <div className="card-body">
              <h5 className="card-title mb-3">
                <i className="bi bi-person me-2"></i>
                Contacto
              </h5>
              <p className="mb-1">
                <strong>{propiedad.propietario_nombre}</strong>
              </p>
              {propiedad.propietario_email && (
                <p className="mb-1">
                  <i className="bi bi-envelope me-2"></i>
                  {propiedad.propietario_email}
                </p>
              )}
              {propiedad.propietario_telefono && (
                <p className="mb-0">
                  <i className="bi bi-phone me-2"></i>
                  {propiedad.propietario_telefono}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Descripción */}
      {propiedad.descripcion && (
        <div className="card mt-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Descripción</h5>
            <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>
              {propiedad.descripcion}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetallePropiedad;
