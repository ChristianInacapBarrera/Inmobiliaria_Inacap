const pool = require('../config/db');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Subir fotografía
exports.subirFotografia = async (req, res) => {
  try {
    const { propiedad_id, es_principal } = req.body;

    if (!req.file) {
      return res.status(400).json({ mensaje: 'Debe seleccionar una imagen.' });
    }

    // Verificar que la propiedad existe
    const [propiedad] = await pool.query('SELECT * FROM propiedades WHERE id = ?', [propiedad_id]);
    
    if (propiedad.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ mensaje: 'Propiedad no encontrada.' });
    }

    // Verificar permisos
    if (req.usuario.rol !== 'admin' && propiedad[0].usuario_id !== req.usuario.id) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ mensaje: 'No tienes permiso para agregar fotos a esta propiedad.' });
    }

    // Verificar cantidad de fotos (máximo 10)
    const [fotos] = await pool.query(
      'SELECT COUNT(*) as total FROM fotografias WHERE propiedad_id = ?',
      [propiedad_id]
    );

    if (fotos[0].total >= 10) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ mensaje: 'Máximo 10 fotografías por propiedad.' });
    }

    // Convertir a WebP
    const webpFilename = Date.now() + '-' + Math.round(Math.random() * 1E9) + '.webp';
    const webpPath = path.join(__dirname, '../../uploads', webpFilename);

    await sharp(req.file.path)
      .webp({ quality: 70 })
      .toFile(webpPath);

    // Eliminar archivo original
    fs.unlinkSync(req.file.path);

    // Actualizar referencias
    req.file.filename = webpFilename;
    req.file.path = webpPath;

    const url = `/uploads/${req.file.filename}`;
    let esPrincipal = es_principal === 'true' || es_principal === true;

    // Si se marca como principal, quitar principal de las demás
    if (esPrincipal) {
      await pool.query(
        'UPDATE fotografias SET es_principal = 0 WHERE propiedad_id = ?',
        [propiedad_id]
      );
    } else if (fotos[0].total === 0) {
      // Primera foto es principal por defecto
      esPrincipal = true;
    }

    const [resultado] = await pool.query(
      'INSERT INTO fotografias (propiedad_id, url, es_principal) VALUES (?, ?, ?)',
      [propiedad_id, url, esPrincipal]
    );

    res.status(201).json({
      mensaje: 'Fotografía subida exitosamente',
      id: resultado.insertId,
      url,
      es_principal: esPrincipal
    });
  } catch (error) {
    console.error(error);
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ mensaje: 'Error al subir fotografía.' });
  }
};

// Obtener fotografías de una propiedad
exports.obtenerFotografias = async (req, res) => {
  try {
    const { propiedad_id } = req.params;

    const [fotografias] = await pool.query(
      'SELECT * FROM fotografias WHERE propiedad_id = ? ORDER BY es_principal DESC, created_at ASC',
      [propiedad_id]
    );

    res.json(fotografias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener fotografías.' });
  }
};

// Establecer imagen principal
exports.establecerPrincipal = async (req, res) => {
  try {
    const { id } = req.params;

    const [fotografia] = await pool.query('SELECT * FROM fotografias WHERE id = ?', [id]);
    
    if (fotografia.length === 0) {
      return res.status(404).json({ mensaje: 'Fotografía no encontrada.' });
    }

    // Verificar permisos
    const [propiedad] = await pool.query(
      'SELECT * FROM propiedades WHERE id = ?',
      [fotografia[0].propiedad_id]
    );

    if (req.usuario.rol !== 'admin' && propiedad[0].usuario_id !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para modificar esta fotografía.' });
    }

    // Quitar principal de todas las fotos de esta propiedad
    await pool.query(
      'UPDATE fotografias SET es_principal = 0 WHERE propiedad_id = ?',
      [fotografia[0].propiedad_id]
    );

    // Establecer la nueva principal
    await pool.query('UPDATE fotografias SET es_principal = 1 WHERE id = ?', [id]);

    res.json({ mensaje: 'Imagen principal actualizada.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al establecer imagen principal.' });
  }
};

// Eliminar fotografía
exports.eliminarFotografia = async (req, res) => {
  try {
    const { id } = req.params;

    const [fotografia] = await pool.query('SELECT * FROM fotografias WHERE id = ?', [id]);
    
    if (fotografia.length === 0) {
      return res.status(404).json({ mensaje: 'Fotografía no encontrada.' });
    }

    // Verificar permisos
    const [propiedad] = await pool.query(
      'SELECT * FROM propiedades WHERE id = ?',
      [fotografia[0].propiedad_id]
    );

    if (req.usuario.rol !== 'admin' && propiedad[0].usuario_id !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar esta fotografía.' });
    }

    // Eliminar archivo físico
    const filePath = path.join(__dirname, '../../uploads', path.basename(fotografia[0].url));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Eliminar de la base de datos
    await pool.query('DELETE FROM fotografias WHERE id = ?', [id]);

    // Si era la principal, asignar otra como principal
    if (fotografia[0].es_principal) {
      const [otraFoto] = await pool.query(
        'SELECT id FROM fotografias WHERE propiedad_id = ? LIMIT 1',
        [fotografia[0].propiedad_id]
      );
      if (otraFoto.length > 0) {
        await pool.query('UPDATE fotografias SET es_principal = 1 WHERE id = ?', [otraFoto[0].id]);
      }
    }

    res.json({ mensaje: 'Fotografía eliminada exitosamente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar fotografía.' });
  }
};
