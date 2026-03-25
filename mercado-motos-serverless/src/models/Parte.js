const { v4: uuidv4 } = require('uuid');

const TIPOS_VALIDOS = [
  'motor',
  'frenos',
  'eléctrico',
  'suspensión',
  'carrocería',
  'transmisión',
  'escape',
  'accesorios'
];

class Parte {
  constructor({ nombre, tipo, precio }) {
    this.id = uuidv4();
    this.nombre = nombre;
    this.tipo = tipo;
    this.precio = precio;
    this.createdAt = new Date().toISOString();
  }

  static getTiposValidos() {
    return TIPOS_VALIDOS;
  }
}

module.exports = { Parte, TIPOS_VALIDOS };
