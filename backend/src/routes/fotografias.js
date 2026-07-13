const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fotografiaController = require('../controllers/fotografiaController');
const verificarToken = require('../middleware/auth');
const verificarRol = require('../middleware/role');

// Configuración de multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos JPG, JPEG, PNG o WEBP'), false);
  }
};

const upload = multer({ 
  storage, 
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB máximo
});

// GET /api/fotografias/:propiedad_id - Obtener fotos de una propiedad
router.get('/:propiedad_id', fotografiaController.obtenerFotografias);

// POST /api/fotografias - Subir fotografía
router.post('/', verificarToken, verificarRol('admin', 'propietario'), 
  upload.single('imagen'), fotografiaController.subirFotografia);

// PUT /api/fotografias/:id/principal - Establecer como principal
router.put('/:id/principal', verificarToken, verificarRol('admin', 'propietario'), 
  fotografiaController.establecerPrincipal);

// DELETE /api/fotografias/:id - Eliminar fotografía
router.delete('/:id', verificarToken, verificarRol('admin', 'propietario'), 
  fotografiaController.eliminarFotografia);

module.exports = router;
