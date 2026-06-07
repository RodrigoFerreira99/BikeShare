const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const ReportAvaria = require('../models/ReportAvaria');
const Bicicleta = require('../models/Bicicleta');
const { body, validationResult } = require('express-validator');

// GET /api/manutencao - Reports do utilizador autenticado
router.get('/', verifyToken, async (req, res) => {
  try {
    const reports = await ReportAvaria.find({ id_utilizador: req.user.id })
      .populate('id_bicicleta')
      .populate('id_utilizador')
      .sort({ dataReport: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/manutencao/all - Todos os reports (admin only)
router.get('/all', verifyToken, isAdmin, async (req, res) => {
  try {
    const reports = await ReportAvaria.find()
      .populate('id_bicicleta')
      .populate('id_utilizador')
      .sort({ dataReport: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/manutencao - Criar report
router.post(
  '/',
  verifyToken,
  [
    body('id_bicicleta').notEmpty().withMessage('ID da bicicleta é obrigatório'),
    body('descricao').notEmpty().withMessage('Descrição é obrigatória'),
    body('prioridade').isIn(['alta', 'média', 'baixa']).withMessage('Prioridade inválida'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id_bicicleta, descricao, prioridade } = req.body;

      // Verificar se bicicleta existe
      const bicicleta = await Bicicleta.findById(id_bicicleta);
      if (!bicicleta) {
        return res.status(404).json({ error: 'Bicicleta não encontrada' });
      }

      const report = new ReportAvaria({
        id_bicicleta,
        id_utilizador: req.user.id,
        descricao,
        prioridade: prioridade || 'média',
      });

      await report.save();

      // Marcar bicicleta como avariada
      bicicleta.estado = 'avariado';
      await bicicleta.save();

      res.status(201).json({ message: 'Report criado', report });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// PATCH /api/manutencao/:id/estado - Mudar estado (admin only)
router.patch('/:id/estado', verifyToken, isAdmin, async (req, res) => {
  try {
    const { estado } = req.body;

    const validStates = ['pendente', 'em_andamento', 'resolvido'];
    if (!validStates.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const report = await ReportAvaria.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true, runValidators: true }
    ).populate('id_bicicleta').populate('id_utilizador');

    if (!report) {
      return res.status(404).json({ error: 'Report não encontrado' });
    }

    // Se resolvido, voltar a bicicleta para disponível
    if (estado === 'resolvido') {
      const bicicleta = await Bicicleta.findById(report.id_bicicleta);
      if (bicicleta) {
        bicicleta.estado = 'disponível';
        bicicleta.ultimaManutencao = new Date();
        await bicicleta.save();
      }
    }

    res.json({ message: 'Estado atualizado', report });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
