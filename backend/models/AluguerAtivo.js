const mongoose = require('mongoose');

const aluguerAtivoSchema = new mongoose.Schema(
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
      unique: true, // Uma bicicleta só pode ter 1 aluguer ativo
    },
    dataHoraInicio: {
      type: Date,
      default: Date.now,
      required: true,
    },
    dataHoraFimPrevista: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AluguerAtivo', aluguerAtivoSchema);
