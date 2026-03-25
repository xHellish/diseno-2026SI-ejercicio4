const partesService = require('../business/partesService');

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Credentials': true
};

module.exports.handler = async (event) => {
  let datos;

  try {
    datos = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'El cuerpo de la solicitud no es un JSON válido', statusCode: 400 })
    };
  }

  try {
    const parte = await partesService.registrarParte(datos);

    return {
      statusCode: 201,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        message: 'Parte registrada exitosamente',
        parte
      })
    };
  } catch (err) {
    if (err.statusCode === 400) {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: err.message, statusCode: 400 })
      };
    }

    console.error('Error interno al crear parte:', err);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Error interno del servidor', statusCode: 500 })
    };
  }
};
