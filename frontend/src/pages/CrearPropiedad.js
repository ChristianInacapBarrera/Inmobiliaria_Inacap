import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { crearPropiedad, subirFotografia, obtenerPropietarios } from '../services/api';

const CrearPropiedad = () => {
  const { usuario, esAdmin } = useAuth();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  const [fotos, setFotos] = useState([]);
  const [propietarios, setPropietarios] = useState([]);
  const [fotoPrincipal, setFotoPrincipal] = useState(0);
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    precio: '',
    tipo: 'casa',
    comuna: '',
    sector: '',
    direccion: '',
    superficie: '',
    superficie_construida: '',
    dormitorios: '',
    baños: '',
    estacionamientos: '',
    usuario_id: ''
  });

  const handleCambio = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (esAdmin()) {
      obtenerPropietarios()
        .then(res => setPropietarios(res.data))
        .catch(() => Swal.fire('Error', 'No se pudieron cargar los propietarios', 'error'));
    }
  }, []);

  const handleFotos = (e) => {
    const archivos = Array.from(e.target.files);
    if (fotos.length + archivos.length > 10) {
      Swal.fire('Error', 'Máximo 10 fotografías', 'error');
      return;
    }
    setFotos(prev => [...prev, ...archivos]);
  };

  const eliminarFoto = (index) => {
    setFotos(prev => prev.filter((_, i) => i !== index));
    if (fotoPrincipal >= fotos.length - 1) {
      setFotoPrincipal(0);
    } else if (index < fotoPrincipal) {
      setFotoPrincipal(prev => prev - 1);
    } else if (index === fotoPrincipal && fotos.length > 1) {
      setFotoPrincipal(0);
    }
  };

  const marcarComoPrincipal = (index) => {
    setFotoPrincipal(index);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titulo || !formData.precio || !formData.comuna || !formData.direccion) {
      Swal.fire('Error', 'Título, precio, comuna y dirección son requeridos', 'error');
      return;
    }

    if (fotos.length === 0) {
      Swal.fire('Error', 'Debe subir al menos 1 fotografía', 'error');
      return;
    }

    try {
      setCargando(true);

      // Crear propiedad
      const datosEnvio = {
        ...formData,
        precio: Number(formData.precio),
        superficie: formData.superficie ? Number(formData.superficie) : null,
        superficie_construida: formData.superficie_construida ? Number(formData.superficie_construida) : null,
        dormitorios: formData.dormitorios ? Number(formData.dormitorios) : 0,
        baños: formData.baños ? Number(formData.baños) : 0,
        estacionamientos: formData.estacionamientos ? Number(formData.estacionamientos) : 0
      };

      // Si es admin y ingresa un usuario_id, enviarlo
      if (esAdmin() && formData.usuario_id) {
        datosEnvio.usuario_id = Number(formData.usuario_id);
      }

      const { data } = await crearPropiedad(datosEnvio);

      // Subir fotos
      for (let i = 0; i < fotos.length; i++) {
        const formFoto = new FormData();
        formFoto.append('propiedad_id', data.id);
        formFoto.append('imagen', fotos[i]);
        formFoto.append('es_principal', i === fotoPrincipal);
        await subirFotografia(formFoto);
      }

      Swal.fire('¡Éxito!', 'Propiedad creada correctamente', 'success');
      navigate('/mis-propiedades');
    } catch (error) {
      Swal.fire('Error', error.response?.data?.mensaje || 'Error al crear propiedad', 'error');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">
        <i className="bi bi-plus-circle me-2"></i>
        Crear Propiedad
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-lg-8">
            {/* Información básica */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Información Básica</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <label className="form-label">Título *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="titulo"
                    value={formData.titulo}
                    onChange={handleCambio}
                    placeholder="Ej: Casa moderna en Las Condes"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-control"
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleCambio}
                    rows="3"
                    placeholder="Describe la propiedad..."
                  ></textarea>
                </div>
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Tipo *</label>
                    <select className="form-select" name="tipo" value={formData.tipo} onChange={handleCambio} required>
                      <option value="casa">Casa</option>
                      <option value="departamento">Departamento</option>
                      <option value="terreno">Terreno</option>
                    </select>
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Precio (CLP) *</label>
                    <input
                      type="number"
                      className="form-control"
                      name="precio"
                      value={formData.precio}
                      onChange={handleCambio}
                      min="0"
                      required
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Estado</label>
                    <select className="form-select" name="estado" value={formData.estado} onChange={handleCambio}>
                      <option value="publicada">Publicada</option>
                      <option value="desactivada">Desactivada</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Ubicación */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Ubicación</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Comuna *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="comuna"
                      value={formData.comuna}
                      onChange={handleCambio}
                      placeholder="Ej: Santiago"
                      required
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Sector</label>
                    <input
                      type="text"
                      className="form-control"
                      name="sector"
                      value={formData.sector}
                      onChange={handleCambio}
                      placeholder="Ej: Centro"
                    />
                  </div>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">Dirección *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleCambio}
                      placeholder="Av. Principal 123"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Características */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Características</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {(formData.tipo === 'casa' || formData.tipo === 'terreno') && (
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Superficie Terreno (m²)</label>
                      <input
                        type="number"
                        className="form-control"
                        name="superficie"
                        value={formData.superficie}
                        onChange={handleCambio}
                        min="0"
                      />
                    </div>
                  )}
                  {formData.tipo !== 'terreno' && (
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Superficie Construida (m²) *</label>
                      <input
                        type="number"
                        className="form-control"
                        name="superficie_construida"
                        value={formData.superficie_construida}
                        onChange={handleCambio}
                        min="0"
                        required={formData.tipo !== 'terreno'}
                      />
                    </div>
                  )}
                  {formData.tipo !== 'terreno' && (
                    <>
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Dormitorios *</label>
                        <input
                          type="number"
                          className="form-control"
                          name="dormitorios"
                          value={formData.dormitorios}
                          onChange={handleCambio}
                          min="0"
                          required
                        />
                      </div>
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Baños *</label>
                        <input
                          type="number"
                          className="form-control"
                          name="baños"
                          value={formData.baños}
                          onChange={handleCambio}
                          min="0"
                          required
                        />
                      </div>
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Estacionamientos</label>
                        <input
                          type="number"
                          className="form-control"
                          name="estacionamientos"
                          value={formData.estacionamientos}
                          onChange={handleCambio}
                          min="0"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            {/* Propietario (solo admin) */}
            {esAdmin() && (
              <div className="card mb-4">
                <div className="card-header">
                  <h5 className="mb-0">Propietario</h5>
                </div>
                <div className="card-body">
                  <div className="mb-3">
                    <label className="form-label">Seleccionar Propietario *</label>
                    <select
                      className="form-select"
                      name="usuario_id"
                      value={formData.usuario_id}
                      onChange={handleCambio}
                      required={esAdmin()}
                    >
                      <option value="">-- Seleccione un propietario --</option>
                      {propietarios.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.nombre} ({p.email})
                        </option>
                      ))}
                    </select>
                    {propietarios.length === 0 && (
                      <small className="text-muted">Cargando propietarios...</small>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Fotografías */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Fotografías ({fotos.length}/10)</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <input
                    type="file"
                    className="form-control"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    onChange={handleFotos}
                    disabled={fotos.length >= 10}
                  />
                  <small className="text-muted">JPG, PNG o WEBP (máx. 5MB c/u)</small>
                </div>
                {fotos.length > 0 && (
                  <div className="row g-2">
                    {fotos.map((foto, index) => (
                      <div className="col-4 position-relative" key={index}>
                        <img
                          src={URL.createObjectURL(foto)}
                          alt=""
                          className="img-thumbnail"
                          style={{
                            height: '80px',
                            width: '100%',
                            objectFit: 'cover',
                            border: index === fotoPrincipal ? '3px solid #0d6efd' : '1px solid #dee2e6'
                          }}
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm position-absolute top-0 end-0"
                          style={{ transform: 'translate(25%, -25%)' }}
                          onClick={() => eliminarFoto(index)}
                        >
                          <i className="bi bi-x"></i>
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm position-absolute bottom-0 start-0 m-1 ${
                            index === fotoPrincipal ? 'btn-warning' : 'btn-outline-secondary'
                          }`}
                          style={{ fontSize: '0.65rem' }}
                          onClick={() => marcarComoPrincipal(index)}
                          title={index === fotoPrincipal ? 'Imagen principal' : 'Marcar como principal'}
                        >
                          <i className={`bi ${index === fotoPrincipal ? 'bi-star-fill' : 'bi-star'}`}></i>
                          {index === fotoPrincipal ? ' Principal' : ''}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Botones */}
            <div className="d-grid gap-2">
              <button type="submit" className="btn btn-primary btn-lg" disabled={cargando}>
                {cargando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Guardando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    Crear Propiedad
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate(-1)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CrearPropiedad;
