const pool = require('../config/db');
const { validarCreacionPropiedad, validarActualizacionPropiedad, validarPorTipo } = require('../validators/propiedadValidator');

// Obtener todas las propiedades (público)
exports.obtenerPropiedades = async (req, res) => {
  try {
    const { tipo, comuna, sector } = req.query;
    
    let consulta = `
      SELECT p.*, u.nombre as propietario_nombre,
        (SELECT url FROM fotografias WHERE propiedad_id = p.id AND es_principal = 1 AND estado = 'activa' LIMIT 1) as imagen_principal
      FROM propiedades p
      JOIN usuarios u ON p.usuario_id = u.id
      WHERE p.estado = 'publicada'
    `;
    const parametros = [];

    if (tipo) {
      consulta += ' AND p.tipo = ?';
      parametros.push(tipo);
    }
    if (comuna) {
      consulta += ' AND p.comuna = ?';
      parametros.push(comuna);
    }
    if (sector) {
      consulta += ' AND p.sector LIKE ?';
      parametros.push(`%${sector}%`);
    }

    consulta += ' ORDER BY p.created_at DESC';

    const [propiedades] = await pool.query(consulta, parametros);
    res.json(propiedades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener propiedades.' });
  }
};

// Obtener una propiedad por ID (público)
exports.obtenerPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    const [propiedades] = await pool.query(`
      SELECT p.*, u.nombre as propietario_nombre, u.email as propietario_email, u.telefono as propietario_telefono
      FROM propiedades p
      JOIN usuarios u ON p.usuario_id = u.id
      WHERE p.id = ?
    `, [id]);

    if (propiedades.length === 0) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada.' });
    }

    const [fotografias] = await pool.query(
      'SELECT * FROM fotografias WHERE propiedad_id = ? AND estado = "activa" ORDER BY es_principal DESC',
      [id]
    );

    res.json({ ...propiedades[0], fotografias });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener propiedad.' });
  }
};

// Crear propiedad (admin o propietario)
exports.crearPropiedad = async (req, res) => {
  try {
    const { titulo, descripcion, precio, tipo, comuna, sector, direccion, 
            superficie, superficie_construida, dormitorios, baños, estacionamientos, usuario_id } = req.body;

    // Si es propietario, asignar su ID
    const propietarioId = req.usuario.rol === 'admin' ? usuario_id : req.usuario.id;

    // Validaciones
    const errores = validarCreacionPropiedad(req.body);
    if (errores.length > 0) {
      return res.status(400).json({ mensaje: 'Errores de validación', errores });
    }

    // Validar que admin seleccione propietario
    if (req.usuario.rol === 'admin' && !usuario_id) {
      return res.status(400).json({ mensaje: 'El administrador debe seleccionar un propietario.' });
    }

    // Verificar que el propietario exista
    if (req.usuario.rol === 'admin') {
      const [propietario] = await pool.query('SELECT id FROM usuarios WHERE id = ? AND rol = "propietario"', [usuario_id]);
      if (propietario.length === 0) {
        return res.status(400).json({ mensaje: 'El propietario seleccionado no es válido.' });
      }
    }

    const [resultado] = await pool.query(
      `INSERT INTO propiedades (titulo, descripcion, precio, tipo, comuna, sector, direccion, 
       superficie, superficie_construida, dormitorios, \`baños\`, estacionamientos, usuario_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [titulo, descripcion || null, precio, tipo, comuna, sector || null, direccion,
       superficie || null, superficie_construida || null, dormitorios || 0, baños || 0, estacionamientos || 0, propietarioId]
    );

    res.status(201).json({
      mensaje: 'Propiedad creada exitosamente',
      id: resultado.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al crear propiedad.' });
  }
};

// Actualizar propiedad
exports.actualizarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, precio, tipo, comuna, sector, direccion,
            superficie, superficie_construida, dormitorios, baños, estacionamientos, estado } = req.body;

    // Verificar que la propiedad existe y pertenece al usuario (si no es admin)
    const [existente] = await pool.query('SELECT * FROM propiedades WHERE id = ?', [id]);
    
    if (existente.length === 0) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada.' });
    }

    if (req.usuario.rol !== 'admin' && existente[0].usuario_id !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para editar esta propiedad.' });
    }

    // Validaciones
    const errores = validarActualizacionPropiedad(req.body);
    if (errores.length > 0) {
      return res.status(400).json({ mensaje: 'Errores de validación', errores });
    }

    // Combinar datos existentes con nuevos
    const datosCompletos = {
      tipo: tipo || existente[0].tipo,
      superficie: superficie ?? existente[0].superficie,
      superficie_construida: superficie_construida ?? existente[0].superficie_construida,
      dormitorios: dormitorios ?? existente[0].dormitorios,
      baños: baños ?? existente[0].baños,
      estacionamientos: estacionamientos ?? existente[0].estacionamientos
    };

    // Validar por tipo con datos combinados
    const erroresTipoVal = validarPorTipo(datosCompletos.tipo, datosCompletos);
    if (erroresTipoVal.length > 0) {
      return res.status(400).json({ mensaje: 'Errores de validación', errores: erroresTipoVal });
    }

    await pool.query(
      `UPDATE propiedades SET titulo = ?, descripcion = ?, precio = ?, tipo = ?, comuna = ?, 
       sector = ?, direccion = ?, superficie = ?, superficie_construida = ?, dormitorios = ?, 
       \`baños\` = ?, estacionamientos = ?, estado = ? WHERE id = ?`,
      [titulo || existente[0].titulo, descripcion ?? existente[0].descripcion, precio || existente[0].precio,
       tipo || existente[0].tipo, comuna || existente[0].comuna, sector ?? existente[0].sector,
       direccion || existente[0].direccion, superficie ?? existente[0].superficie,
       superficie_construida ?? existente[0].superficie_construida, dormitorios ?? existente[0].dormitorios,
       baños ?? existente[0].baños, estacionamientos ?? existente[0].estacionamientos,
       estado || existente[0].estado, id]
    );

    res.json({ mensaje: 'Propiedad actualizada exitosamente.' });
  } catch (error) {
    console.error('Error al actualizar propiedad:', error.message);
    res.status(500).json({ mensaje: 'Error al actualizar propiedad.', detalle: error.message });
  }
};

// Eliminar propiedad
exports.eliminarPropiedad = async (req, res) => {
  try {
    const { id } = req.params;

    const [existente] = await pool.query('SELECT * FROM propiedades WHERE id = ?', [id]);
    
    if (existente.length === 0) {
      return res.status(404).json({ mensaje: 'Propiedad no encontrada.' });
    }

    if (req.usuario.rol !== 'admin' && existente[0].usuario_id !== req.usuario.id) {
      return res.status(403).json({ mensaje: 'No tienes permiso para eliminar esta propiedad.' });
    }

    await pool.query('DELETE FROM propiedades WHERE id = ?', [id]);
    res.json({ mensaje: 'Propiedad eliminada exitosamente.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al eliminar propiedad.' });
  }
};

// Obtener propiedades del usuario autenticado
exports.obtenerMisPropiedades = async (req, res) => {
  try {
    const [propiedades] = await pool.query(`
      SELECT p.*,
        (SELECT url FROM fotografias WHERE propiedad_id = p.id AND es_principal = 1 AND estado = 'activa' LIMIT 1) as imagen_principal
      FROM propiedades p
      WHERE p.usuario_id = ?
      ORDER BY p.created_at DESC
    `, [req.usuario.id]);

    res.json(propiedades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener propiedades.' });
  }
};

// Admin: Obtener todas las propiedades
exports.adminObtenerPropiedades = async (req, res) => {
  try {
    const [propiedades] = await pool.query(`
      SELECT p.*, u.nombre as propietario_nombre,
        (SELECT url FROM fotografias WHERE propiedad_id = p.id AND es_principal = 1 AND estado = 'activa' LIMIT 1) as imagen_principal
      FROM propiedades p
      JOIN usuarios u ON p.usuario_id = u.id
      ORDER BY p.created_at DESC
    `);

    res.json(propiedades);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener propiedades.' });
  }
};
