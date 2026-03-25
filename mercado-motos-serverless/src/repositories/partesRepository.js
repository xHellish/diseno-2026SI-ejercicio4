const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand
} = require('@aws-sdk/lib-dynamodb');

const TABLE_NAME = process.env.DYNAMODB_TABLE || 'PartesMoto';

const clientConfig = {
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local'
  }
};

if (process.env.IS_OFFLINE === 'true' || process.env.IS_OFFLINE === true) {
  clientConfig.endpoint = process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000';
}

const dynamoClient = new DynamoDBClient(clientConfig);
const docClient = DynamoDBDocumentClient.from(dynamoClient);

async function guardarParte(parte) {
  const command = new PutCommand({
    TableName: TABLE_NAME,
    Item: {
      id: parte.id,
      nombre: parte.nombre,
      tipo: parte.tipo,
      precio: parte.precio,
      createdAt: parte.createdAt
    }
  });

  await docClient.send(command);
  return parte;
}

async function obtenerPartesPorTipo(tipo) {
  const command = new QueryCommand({
    TableName: TABLE_NAME,
    IndexName: 'TipoIndex',
    KeyConditionExpression: 'tipo = :tipo',
    ExpressionAttributeValues: {
      ':tipo': tipo
    }
  });

  const result = await docClient.send(command);
  return result.Items || [];
}

module.exports = { guardarParte, obtenerPartesPorTipo };
