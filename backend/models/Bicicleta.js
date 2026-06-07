const mongoose = require('mongoose');

const bicicletaSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      required: [true, 'Código é obrigatório'],
      unique: true,
      trim: true,
    },
    modelo: {
      type: String,
      enum: ['Mountain Pro', 'City Comfort', 'Urban Speed'],
      required: [true, 'Modelo é obrigatório'],
    },
    estado: {
      type: String,
      enum: ['disponível', 'em_uso', 'manutenção', 'avariado', 'reservado'],
      default: 'disponível',
    },
    id_estacao: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Estacao',
      required: [true, 'Estação é obrigatória'],
    },
    ultimaManutencao: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bicicleta', bicicletaSchema);
