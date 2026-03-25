const { Parte, TIPOS_VALIDOS } = require('../models/Parte');
const partesRepository = require('../repositories/partesRepository');

async function registrarParte(datos) {
  const { nombre, tipo, precio } = datos;

  if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
    throw { statusCode: 400, message: 'El campo "nombre" es obligatorio y no puede estar vacío' };
  }

  if (nombre.trim().length > 100) {
    throw { statusCode: 400, message: 'El campo "nombre" no puede superar los 100 caracteres' };
  }

  if (!tipo || typeof tipo !== 'string' || tipo.trim() === '') {
    throw { statusCode: 400, message: 'El campo "tipo" es obligatorio' };
  }

  if (!TIPOS_VALIDOS.includes(tipo.trim())) {
    throw {
      statusCode: 400,
      message: `El campo "tipo" debe ser uno de los siguientes valores: ${TIPOS_VALIDOS.join(', ')}`
    };
  }

  if (precio === undefined || precio === null || precio === '') {
    throw { statusCode: 400, message: 'El campo "precio" es obligatorio' };
  }

  const precioNum = Number(precio);
  if (isNaN(precioNum) || precioNum <= 0) {
    throw { statusCode: 400, message: 'El campo "precio" debe ser un número positivo mayor a 0' };
  }

  const parte = new Parte({
    nombre: nombre.trim(),
    tipo: tipo.trim(),
    precio: precioNum
  });

  await partesRepository.guardarParte(parte);

  return parte;
}

async function buscarPartesPorTipo(tipo) {
  if (!tipo || typeof tipo !== 'string' || tipo.trim() === '') {
    throw { statusCode: 400, message: 'El parámetro "tipo" es obligatorio' };
  }

  if (!TIPOS_VALIDOS.includes(tipo.trim())) {
    throw {
      statusCode: 400,
      message: `El parámetro "tipo" debe ser uno de los siguientes valores: ${TIPOS_VALIDOS.join(', ')}`
    };
  }

  const partes = await partesRepository.obtenerPartesPorTipo(tipo.trim());
  return partes;
}

module.exports = { registrarParte, buscarPartesPorTipo };
