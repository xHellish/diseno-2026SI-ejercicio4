const partesService = require('../business/partesService');

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Credentials': true
};

module.exports.handler = async (event) => {
  const queryParams = event.queryStringParameters || {};
  const tipo = queryParams.tipo;

  try {
    const partes = await partesService.buscarPartesPorTipo(tipo);

    return {
      statusCode: 200,
      headers: CORS_HEADERS,
      body: JSON.stringify({
        tipo: tipo,
        cantidad: partes.length,
        partes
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

    console.error('Error interno al listar partes:', err);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Error interno del servidor', statusCode: 500 })
    };
  }
};
