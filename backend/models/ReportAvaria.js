const mongoose = require('mongoose');

const reportAvariaSchema = new mongoose.Schema(
  {
    id_bicicleta: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bicicleta',
      required: true,
    },
    id_utilizador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    descricao: {
      type: String,
      required: [true, 'Descrição é obrigatória'],
      trim: true,
    },
    prioridade: {
      type: String,
      enum: ['alta', 'média', 'baixa'],
      default: 'média',
    },
    estado: {
      type: String,
      enum: ['pendente', 'em_andamento', 'resolvido'],
      default: 'pendente',
    },
    dataReport: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ReportAvaria', reportAvariaSchema);
