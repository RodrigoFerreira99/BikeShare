const mongoose = require('mongoose');

const estacaoSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: [true, 'Nome da estação é obrigatório'],
      unique: true,
      trim: true,
    },
    capacidade: {
      type: Number,
      required: [true, 'Capacidade é obrigatória'],
      min: [1, 'Capacidade deve ser maior que 0'],
    },
    endereco: {
      type: String,
      required: [true, 'Endereço é obrigatório'],
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude é obrigatória'],
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude é obrigatória'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Estacao', estacaoSchema);
