#!/bin/bash
# start-dev.sh — Inicia serverless-offline con DynamoDB local

echo "=============================================="
echo "  Mercado Motos — Iniciando entorno local"
echo "=============================================="

# Verificar que las dependencias estén instaladas
if [ ! -d "node_modules" ]; then
  echo "[INFO] node_modules no encontrado. Ejecutando npm install..."
  npm install
fi

# Iniciar serverless-offline (incluye DynamoDB local via plugin)
echo "[INFO] Iniciando serverless offline..."
echo "[INFO] API Gateway simulado: http://localhost:3000"
echo "[INFO] DynamoDB Local:       http://localhost:8000"
echo ""

npx serverless offline start
