import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { adminObtenerPropiedades, eliminarPropiedad, actualizarPropiedad } from '../services/api';

const AdminPropiedades = () => {
  const [propiedades, setPropiedades] = useState([]);
  const [cargando, setCargando] = useState(true);
  const { usuario, esAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!esAdmin()) {
      Swal.fire('Acceso denegado', 'Solo administradores pueden acceder', 'error');
      navigate('/');
      return;
    }
    cargarPropiedades();
  }, [usuario]);

  const cargarPropiedades = async () => {
    try {
      setCargando(true);
      const { data } = await adminObtenerPropiedades();
      setPropiedades(data);
    } catch (error) {
      Swal.fire('Error', 'No se pudieron cargar las propiedades', 'error');
    } finally {
      setCargando(false);
    }
  };

  const handleEliminar = async (id) => {
    const resultado = await Swal.fire({
      title: '¿Eliminar propiedad?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (resultado.isConfirmed) {
      try {
        await eliminarPropiedad(id);
        Swal.fire('Eliminada', 'La propiedad ha sido eliminada', 'success');
        cargarPropiedades();
      } catch (error) {
        Swal.fire('Error', 'No se pudo eliminar la propiedad', 'error');
      }
    }
  };

  const handleCambiarEstado = async (id, nuevoEstado) => {
    try {
      await actualizarPropiedad(id, { estado: nuevoEstado });
      Swal.fire('Actualizado', `Propiedad ${nuevoEstado}`, 'success');
      cargarPropiedades();
    } catch (error) {
      Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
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

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>
          <i className="bi bi-gear me-2"></i>
          Administrar Propiedades
        </h2>
        <Link to="/crear-propiedad" className="btn btn-primary">
          <i className="bi bi-plus-lg me-2"></i>
          Nueva Propiedad
        </Link>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-dark">
                <tr>
                  <th>ID</th>
                  <th>Imagen</th>
                  <th>Título</th>
                  <th>Tipo</th>
                  <th>Propietario</th>
                  <th>Comuna</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {propiedades.map(propiedad => (
                  <tr key={propiedad.id}>
                    <td>{propiedad.id}</td>
                    <td>
                      <img
                        src={propiedad.imagen_principal ? `http://localhost:3000${propiedad.imagen_principal}` : 'https://via.placeholder.com/60x40?text=Img'}
                        alt=""
                        className="rounded"
                        style={{ width: '60px', height: '40px', objectFit: 'cover' }}
                      />
                    </td>
                    <td>{propiedad.titulo}</td>
                    <td>
                      <span className={`badge ${propiedad.tipo === 'casa' ? 'bg-success' : propiedad.tipo === 'departamento' ? 'bg-primary' : 'bg-warning'}`}>
                        {propiedad.tipo}
                      </span>
                    </td>
                    <td>{propiedad.propietario_nombre}</td>
                    <td>{propiedad.comuna}</td>
                    <td>{formatearPrecio(propiedad.precio)}</td>
                    <td>
                      <span className={`badge ${propiedad.estado === 'publicada' ? 'bg-success' : 'bg-secondary'}`}>
                        {propiedad.estado}
                      </span>
                    </td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Link to={`/editar-propiedad/${propiedad.id}`} className="btn btn-outline-primary" title="Editar">
                          <i className="bi bi-pencil"></i>
                        </Link>
                        {propiedad.estado === 'publicada' ? (
                          <button
                            className="btn btn-outline-warning"
                            onClick={() => handleCambiarEstado(propiedad.id, 'desactivada')}
                            title="Desactivar"
                          >
                            <i className="bi bi-eye-slash"></i>
                          </button>
                        ) : (
                          <button
                            className="btn btn-outline-success"
                            onClick={() => handleCambiarEstado(propiedad.id, 'publicada')}
                            title="Publicar"
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                        )}
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleEliminar(propiedad.id)}
                          title="Eliminar"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPropiedades;
