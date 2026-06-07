const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const HistoricoAluguer = require('../models/HistoricoAluguer');

// GET /api/historico - Histórico do utilizador autenticado
router.get('/', verifyToken, async (req, res) => {
  try {
    const historico = await HistoricoAluguer.find({ id_utilizador: req.user.id })
      .populate('id_utilizador')
      .populate('id_bicicleta')
      .populate('id_estacao_inicio')
      .populate('id_estacao_fim')
      .sort({ dataHoraInicio: -1 });

    res.json(historico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/historico/all - Histórico global (admin only)
router.get('/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const historico = await HistoricoAluguer.find()
      .populate('id_utilizador')
      .populate('id_bicicleta')
      .populate('id_estacao_inicio')
      .populate('id_estacao_fim')
      .sort({ dataHoraInicio: -1 });

    res.json(historico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
