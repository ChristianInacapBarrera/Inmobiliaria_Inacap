// Validaciones para propiedades

const tiposPermitidos = ['casa', 'departamento', 'terreno'];
const estadosPermitidos = ['publicada', 'desactivada', 'vendida', 'arrendada'];

// Validar tipo de propiedad
const validarTipo = (tipo) => {
  if (!tipo) return 'El tipo de propiedad es requerido.';
  if (!tiposPermitidos.includes(tipo.toLowerCase())) {
    return `Tipo inválido. Debe ser: ${tiposPermitidos.join(', ')}`;
  }
  return null;
};

// Validar estado
const validarEstado = (estado) => {
  if (estado && !estadosPermitidos.includes(estado.toLowerCase())) {
    return `Estado inválido. Debe ser: ${estadosPermitidos.join(', ')}`;
  }
  return null;
};

// Validar precio
const validarPrecio = (precio) => {
  if (!precio) return 'El precio es requerido.';
  const precioNum = Number(precio);
  if (isNaN(precioNum) || precioNum <= 0) {
    return 'El precio debe ser un número mayor a 0.';
  }
  if (precioNum > 999999999999) {
    return 'El precio excede el máximo permitido.';
  }
  return null;
};

// Validar números enteros no negativos
const validarEnteroNoNegativo = (valor, nombre) => {
  if (valor === undefined || valor === null || valor === '') return null;
  const num = Number(valor);
  if (isNaN(num) || !Number.isInteger(num) || num < 0) {
    return `${nombre} debe ser un número entero no negativo.`;
  }
  return null;
};

// Validar números decimales no negativos
const validarDecimalNoNegativo = (valor, nombre) => {
  if (valor === undefined || valor === null || valor === '') return null;
  const num = Number(valor);
  if (isNaN(num) || num < 0) {
    return `${nombre} debe ser un número no negativo.`;
  }
  return null;
};

// Validar texto
const validarTexto = (valor, nombre, requerido = false, maxLongitud = 255) => {
  if (requerido && (!valor || valor.trim() === '')) {
    return `${nombre} es requerido.`;
  }
  if (valor && valor.length > maxLongitud) {
    return `${nombre} no debe exceder ${maxLongitud} caracteres.`;
  }
  return null;
};

// Validación específica por tipo de propiedad
const validarPorTipo = (tipo, datos) => {
  const errores = [];
  const tipoLower = tipo?.toLowerCase();

  if (tipoLower === 'casa') {
    // Casa: requiere superficie, superficie_construida, dormitorios, baños, estacionamientos
    if (!datos.superficie) errores.push('Casa requiere superficie del terreno.');
    if (!datos.superficie_construida) errores.push('Casa requiere superficie construida.');
    
    const dormitoriosErr = validarEnteroNoNegativo(datos.dormitorios, 'Dormitorios');
    if (dormitoriosErr) errores.push(dormitoriosErr);
    else if (datos.dormitorios !== undefined && datos.dormitorios < 1) errores.push('Casa debe tener al menos 1 dormitorio.');
    
    const bañosErr = validarEnteroNoNegativo(datos.baños, 'Baños');
    if (bañosErr) errores.push(bañosErr);
    else if (datos.baños !== undefined && datos.baños < 1) errores.push('Casa debe tener al menos 1 baño.');
    
    const estErr = validarEnteroNoNegativo(datos.estacionamientos, 'Estacionamientos');
    if (estErr) errores.push(estErr);

  } else if (tipoLower === 'departamento') {
    // Departamento: requiere superficie_construida, dormitorios, baños; estacionamientos opcional
    if (!datos.superficie_construida) errores.push('Departamento requiere superficie construida.');
    
    const dormitoriosErr = validarEnteroNoNegativo(datos.dormitorios, 'Dormitorios');
    if (dormitoriosErr) errores.push(dormitoriosErr);
    else if (datos.dormitorios !== undefined && datos.dormitorios < 1) errores.push('Departamento debe tener al menos 1 dormitorio.');
    
    const bañosErr = validarEnteroNoNegativo(datos.baños, 'Baños');
    if (bañosErr) errores.push(bañosErr);
    else if (datos.baños !== undefined && datos.baños < 1) errores.push('Departamento debe tener al menos 1 baño.');
    
    const estErr = validarEnteroNoNegativo(datos.estacionamientos, 'Estacionamientos');
    if (estErr) errores.push(estErr);
    
    // Departamento NO debería tener superficie de terreno
    if (datos.superficie) errores.push('Departamento no debe tener superficie de terreno.');

  } else if (tipoLower === 'terreno') {
    // Terreno: solo superficie, NO dormitorios, baños, estacionamientos ni superficie_construida
    if (!datos.superficie) errores.push('Terreno requiere superficie.');
    
    if (datos.superficie_construida) errores.push('Terreno no debe tener superficie construida.');
    if (datos.dormitorios) errores.push('Terreno no debe tener dormitorios.');
    if (datos.baños) errores.push('Terreno no debe tener baños.');
    if (datos.estacionamientos) errores.push('Terreno no debe tener estacionamientos.');
  }

  return errores;
};

exports.validarPorTipo = validarPorTipo;

// Validación completa al crear propiedad
exports.validarCreacionPropiedad = (datos) => {
  const errores = [];

  // Campos requeridos
  const tituloErr = validarTexto(datos.titulo, 'Título', true, 200);
  if (tituloErr) errores.push(tituloErr);

  const tipoErr = validarTipo(datos.tipo);
  if (tipoErr) errores.push(tipoErr);

  const precioErr = validarPrecio(datos.precio);
  if (precioErr) errores.push(precioErr);

  const comunaErr = validarTexto(datos.comuna, 'Comuna', true, 100);
  if (comunaErr) errores.push(comunaErr);

  const direccionErr = validarTexto(datos.direccion, 'Dirección', true, 255);
  if (direccionErr) errores.push(direccionErr);

  // Descripción opcional
  if (datos.descripcion) {
    const descErr = validarTexto(datos.descripcion, 'Descripción', false, 2000);
    if (descErr) errores.push(descErr);
  }

  // Estado
  const estadoErr = validarEstado(datos.estado);
  if (estadoErr) errores.push(estadoErr);

  // Validar numéricos
  const supErr = validarDecimalNoNegativo(datos.superficie, 'Superficie');
  if (supErr) errores.push(supErr);

  const supConstErr = validarDecimalNoNegativo(datos.superficie_construida, 'Superficie construida');
  if (supConstErr) errores.push(supConstErr);

  const dormErr = validarEnteroNoNegativo(datos.dormitorios, 'Dormitorios');
  if (dormErr) errores.push(dormErr);

  const banErr = validarEnteroNoNegativo(datos.baños, 'Baños');
  if (banErr) errores.push(banErr);

  const estErr = validarEnteroNoNegativo(datos.estacionamientos, 'Estacionamientos');
  if (estErr) errores.push(estErr);

  // Validación por tipo (solo si no hay errores básicos)
  if (errores.length === 0 && datos.tipo) {
    const erroresTipo = validarPorTipo(datos.tipo, datos);
    errores.push(...erroresTipo);
  }

  return errores;
};

// Validación completa al actualizar propiedad
exports.validarActualizacionPropiedad = (datos) => {
  const errores = [];

  // Si viene tipo, validar
  if (datos.tipo) {
    const tipoErr = validarTipo(datos.tipo);
    if (tipoErr) errores.push(tipoErr);
  }

  // Si viene precio, validar
  if (datos.precio !== undefined) {
    const precioErr = validarPrecio(datos.precio);
    if (precioErr) errores.push(precioErr);
  }

  // Validar numéricos si vienen
  if (datos.superficie !== undefined) {
    const supErr = validarDecimalNoNegativo(datos.superficie, 'Superficie');
    if (supErr) errores.push(supErr);
  }

  if (datos.superficie_construida !== undefined) {
    const supConstErr = validarDecimalNoNegativo(datos.superficie_construida, 'Superficie construida');
    if (supConstErr) errores.push(supConstErr);
  }

  if (datos.dormitorios !== undefined) {
    const dormErr = validarEnteroNoNegativo(datos.dormitorios, 'Dormitorios');
    if (dormErr) errores.push(dormErr);
  }

  if (datos.baños !== undefined) {
    const banErr = validarEnteroNoNegativo(datos.baños, 'Baños');
    if (banErr) errores.push(banErr);
  }

  if (datos.estacionamientos !== undefined) {
    const estErr = validarEnteroNoNegativo(datos.estacionamientos, 'Estacionamientos');
    if (estErr) errores.push(estErr);
  }

  // Validación por tipo
  if (datos.tipo) {
    const erroresTipo = validarPorTipo(datos.tipo, datos);
    errores.push(...erroresTipo);
  }

  return errores;
};
