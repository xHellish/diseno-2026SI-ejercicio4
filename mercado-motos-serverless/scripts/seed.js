const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const seedData = require('../seed-data.json');

const client = new DynamoDBClient({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000',
  credentials: {
    accessKeyId: 'local',
    secretAccessKey: 'local'
  }
});

const docClient = DynamoDBDocumentClient.from(client);

async function seed() {
  console.log(`Insertando ${seedData.length} registros en la tabla "PartesMoto"...`);

  for (const item of seedData) {
    try {
      await docClient.send(new PutCommand({
        TableName: 'PartesMoto',
        Item: item
      }));
      console.log(`  OK: ${item.nombre} (${item.tipo})`);
    } catch (err) {
      console.error(`  ERROR al insertar "${item.nombre}":`, err.message);
    }
  }

  console.log('Seed completado.');
}

seed();
