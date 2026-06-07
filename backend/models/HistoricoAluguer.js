const mongoose = require('mongoose');

const historicoAluguerSchema = new mongoose.Schema(
  {
    id_utilizador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    id_bicicleta: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bicicleta',
      required: true,
    },
    id_estacao_inicio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Estacao',
      required: true,
    },
    id_estacao_fim: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Estacao',
      required: true,
    },
    dataHoraInicio: {
      type: Date,
      required: true,
    },
    dataHoraFim: {
      type: Date,
      required: true,
    },
    duracao: {
      type: Number, // em minutos
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HistoricoAluguer', historicoAluguerSchema);
