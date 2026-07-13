import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { obtenerPropiedad, actualizarPropiedad, subirFotografia, eliminarFotografia, establecerPrincipal } from '../services/api';

const EditarPropiedad = () => {
  const { id } = useParams();
  const { usuario, esAdmin } = useAuth();
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [fotos, setFotos] = useState([]);
  const [fotosExistentes, setFotosExistentes] = useState([]);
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
    estado: 'publicada'
  });

  useEffect(() => {
    cargarPropiedad();
  }, [id]);

  const cargarPropiedad = async () => {
    try {
      setCargando(true);
      const { data } = await obtenerPropiedad(id);
      
      // Verificar permisos
      if (!esAdmin() && data.usuario_id !== usuario.id) {
        Swal.fire('Error', 'No tienes permiso para editar esta propiedad', 'error');
        navigate('/');
        return;
      }

      setFormData({
        titulo: data.titulo || '',
        descripcion: data.descripcion || '',
        precio: data.precio || '',
        tipo: data.tipo || 'casa',
        comuna: data.comuna || '',
        sector: data.sector || '',
        direccion: data.direccion || '',
        superficie: data.superficie || '',
        superficie_construida: data.superficie_construida || '',
        dormitorios: data.dormitorios || '',
        baños: data.baños || '',
        estacionamientos: data.estacionamientos || '',
        estado: data.estado || 'publicada'
      });
      setFotosExistentes(data.fotografias || []);
    } catch (error) {
      Swal.fire('Error', 'Propiedad no encontrada', 'error');
      navigate('/');
    } finally {
      setCargando(false);
    }
  };

  const handleCambio = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFotos = (e) => {
    const archivos = Array.from(e.target.files);
    if (fotos.length + archivos.length > 10) {
      Swal.fire('Error', 'Máximo 10 fotografías', 'error');
      return;
    }
    setFotos(prev => [...prev, ...archivos]);
  };

  const eliminarFotoNueva = (index) => {
    setFotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleEliminarFotoExistente = async (fotoId) => {
    const resultado = await Swal.fire({
      title: '¿Eliminar foto?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        await eliminarFotografia(fotoId);
        setFotosExistentes(prev => prev.filter(f => f.id !== fotoId));
        Swal.fire('Eliminada', 'Foto eliminada', 'success');
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la foto', 'error');
      }
    }
  };

  const handleEstablecerPrincipal = async (fotoId) => {
    try {
      await establecerPrincipal(fotoId);
      setFotosExistentes(prev => prev.map(f => ({
        ...f,
        es_principal: f.id === fotoId ? 1 : 0
      })));
      Swal.fire('Actualizada', 'Imagen principal actualizada', 'success');
    } catch (error) {
      Swal.fire('Error', 'No se pudo actualizar', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.titulo || !formData.precio || !formData.comuna || !formData.direccion) {
      Swal.fire('Error', 'Título, precio, comuna y dirección son requeridos', 'error');
      return;
    }

    try {
      setGuardando(true);

      // Actualizar propiedad
      const datosEnvio = {
        ...formData,
        precio: Number(formData.precio),
        superficie: formData.superficie ? Number(formData.superficie) : null,
        superficie_construida: formData.superficie_construida ? Number(formData.superficie_construida) : null,
        dormitorios: formData.dormitorios ? Number(formData.dormitorios) : 0,
        baños: formData.baños ? Number(formData.baños) : 0,
        estacionamientos: formData.estacionamientos ? Number(formData.estacionamientos) : 0
      };

      await actualizarPropiedad(id, datosEnvio);

      // Subir fotos nuevas
      for (let i = 0; i < fotos.length; i++) {
        const formFoto = new FormData();
        formFoto.append('propiedad_id', id);
        formFoto.append('imagen', fotos[i]);
        await subirFotografia(formFoto);
      }

      Swal.fire('¡Éxito!', 'Propiedad actualizada correctamente', 'success');
      navigate('/mis-propiedades');
    } catch (error) {
      Swal.fire('Error', error.response?.data?.mensaje || 'Error al actualizar', 'error');
    } finally {
      setGuardando(false);
    }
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

  return (
    <div className="container py-4">
      <h2 className="mb-4">
        <i className="bi bi-pencil-square me-2"></i>
        Editar Propiedad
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
                  ></textarea>
                </div>
                <div className="row">
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Tipo *</label>
                    <select className="form-select" name="tipo" value={formData.tipo} onChange={handleCambio} required>
                      <option value="casa">Casa</option>
                      <option value="departamento">Departamento</option>
                      <option value="terreno">Terreno</option>
                    </select>
                  </div>
                  <div className="col-md-3 mb-3">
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
                  <div className="col-md-3 mb-3">
                    <label className="form-label">Estado</label>
                    <select className="form-select" name="estado" value={formData.estado} onChange={handleCambio}>
                      <option value="publicada">Publicada</option>
                      <option value="desactivada">Desactivada</option>
                      <option value="vendida">Vendida</option>
                      <option value="arrendada">Arrendada</option>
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
                      <label className="form-label">Superficie Construida (m²)</label>
                      <input
                        type="number"
                        className="form-control"
                        name="superficie_construida"
                        value={formData.superficie_construida}
                        onChange={handleCambio}
                        min="0"
                      />
                    </div>
                  )}
                  {formData.tipo !== 'terreno' && (
                    <>
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Dormitorios</label>
                        <input
                          type="number"
                          className="form-control"
                          name="dormitorios"
                          value={formData.dormitorios}
                          onChange={handleCambio}
                          min="0"
                        />
                      </div>
                      <div className="col-md-4 mb-3">
                        <label className="form-label">Baños</label>
                        <input
                          type="number"
                          className="form-control"
                          name="baños"
                          value={formData.baños}
                          onChange={handleCambio}
                          min="0"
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
            {/* Fotografías existentes */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Fotografías Actuales ({fotosExistentes.length})</h5>
              </div>
              <div className="card-body">
                {fotosExistentes.length === 0 ? (
                  <p className="text-muted mb-0">No hay fotografías</p>
                ) : (
                  <div className="row g-2">
                    {fotosExistentes.map(foto => (
                      <div className="col-4 position-relative" key={foto.id}>
                        <img
                          src={`http://localhost:3000${foto.url}`}
                          alt=""
                          className="img-thumbnail"
                          style={{ height: '80px', width: '100%', objectFit: 'cover' }}
                        />
                        <div className="position-absolute top-0 end-0" style={{ transform: 'translate(25%, -25%)' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${foto.es_principal ? 'btn-warning' : 'btn-outline-secondary'}`}
                            onClick={() => handleEstablecerPrincipal(foto.id)}
                            title="Establecer como principal"
                          >
                            <i className="bi bi-star-fill"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm ms-1"
                            onClick={() => handleEliminarFotoExistente(foto.id)}
                          >
                            <i className="bi bi-x"></i>
                          </button>
                        </div>
                        {foto.es_principal && (
                          <span className="badge bg-warning position-absolute bottom-0 start-0">Principal</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Agregar fotos nuevas */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Agregar Fotos ({fotos.length} nuevas)</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <input
                    type="file"
                    className="form-control"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    onChange={handleFotos}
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
                          style={{ height: '80px', width: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          className="btn btn-danger btn-sm position-absolute top-0 end-0"
                          style={{ transform: 'translate(25%, -25%)' }}
                          onClick={() => eliminarFotoNueva(index)}
                        >
                          <i className="bi bi-x"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Botones */}
            <div className="d-grid gap-2">
              <button type="submit" className="btn btn-primary btn-lg" disabled={guardando}>
                {guardando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Guardando...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    Guardar Cambios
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

export default EditarPropiedad;
