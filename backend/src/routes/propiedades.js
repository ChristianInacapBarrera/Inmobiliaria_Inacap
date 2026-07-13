const express = require('express');
const router = express.Router();
const propiedadController = require('../controllers/propiedadController');
const verificarToken = require('../middleware/auth');
const verificarRol = require('../middleware/role');

// GET /api/propiedades - Listado público
router.get('/', propiedadController.obtenerPropiedades);

// GET /api/propiedades/mis-propiedades - Propiedades del usuario
router.get('/mis-propiedades', verificarToken, propiedadController.obtenerMisPropiedades);

// GET /api/propiedades/admin - Admin: todas las propiedades
router.get('/admin', verificarToken, verificarRol('admin'), propiedadController.adminObtenerPropiedades);

// GET /api/propiedades/:id - Detalle público
router.get('/:id', propiedadController.obtenerPropiedad);

// POST /api/propiedades - Crear propiedad
router.post('/', verificarToken, verificarRol('admin', 'propietario'), propiedadController.crearPropiedad);

// PUT /api/propiedades/:id - Actualizar propiedad
router.put('/:id', verificarToken, verificarRol('admin', 'propietario'), propiedadController.actualizarPropiedad);

// DELETE /api/propiedades/:id - Eliminar propiedad
router.delete('/:id', verificarToken, verificarRol('admin', 'propietario'), propiedadController.eliminarPropiedad);

module.exports = router;
