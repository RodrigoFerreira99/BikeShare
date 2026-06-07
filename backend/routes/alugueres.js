const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const AluguerAtivo = require('../models/AluguerAtivo');
const HistoricoAluguer = require('../models/HistoricoAluguer');
const Bicicleta = require('../models/Bicicleta');
const { body, validationResult } = require('express-validator');

// GET /api/alugueres/meu - Aluguer ativo do utilizador
router.get('/meu', verifyToken, async (req, res) => {
  try {
    const aluguer = await AluguerAtivo.findOne({ id_utilizador: req.user.id })
      .populate('id_bicicleta')
      .populate('id_utilizador');
    
    if (!aluguer) {
      return res.json(null);
    }

    res.json(aluguer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/alugueres/reservar - Reservar bicicleta
router.post(
  '/reservar',
  verifyToken,
  [
    body('id_bicicleta').notEmpty().withMessage('ID da bicicleta é obrigatório'),
    body('dataHoraFimPrevista').notEmpty().withMessage('Data de fim é obrigatória'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { id_bicicleta, dataHoraFimPrevista } = req.body;

      // Verificar se bicicleta existe e está disponível
      const bicicleta = await Bicicleta.findById(id_bicicleta);
      if (!bicicleta) {
        return res.status(404).json({ error: 'Bicicleta não encontrada' });
      }

      if (bicicleta.estado !== 'disponível') {
        return res.status(400).json({ error: 'Bicicleta não está disponível' });
      }

      // Verificar se já existe aluguer ativo para esta bicicleta
      const existingAluguer = await AluguerAtivo.findOne({ id_bicicleta });
      if (existingAluguer) {
        return res.status(400).json({ error: 'Bicicleta já está alugada' });
      }

      // Criar novo aluguer
      const aluguer = new AluguerAtivo({
        id_utilizador: req.user.id,
        id_bicicleta,
        dataHoraFimPrevista,
      });

      await aluguer.save();

      // Atualizar estado da bicicleta
      bicicleta.estado = 'em_uso';
      await bicicleta.save();

      res.status(201).json({ message: 'Bicicleta reservada', aluguer });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// DELETE /api/alugueres/cancelar/:id - Cancelar reserva
router.delete('/cancelar/:id', verifyToken, async (req, res) => {
  try {
    const aluguer = await AluguerAtivo.findById(req.params.id);
    
    if (!aluguer) {
      return res.status(404).json({ error: 'Aluguer não encontrado' });
    }

    if (aluguer.id_utilizador.toString() !== req.user.id && req.user.tipo !== 'admin') {
      return res.status(403).json({ error: 'Sem permissão' });
    }

    // Atualizar estado da bicicleta
    const bicicleta = await Bicicleta.findById(aluguer.id_bicicleta);
    if (bicicleta) {
      bicicleta.estado = 'disponível';
      await bicicleta.save();
    }

    await AluguerAtivo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reserva cancelada' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/alugueres/devolver - Terminar aluguer
router.post('/devolver', verifyToken, async (req, res) => {
  try {
    const { id_aluguer, id_estacao_fim, id_estacao_inicio } = req.body;

    const aluguer = await AluguerAtivo.findById(id_aluguer);
    if (!aluguer) {
      return res.status(404).json({ error: 'Aluguer não encontrado' });
    }

    if (aluguer.id_utilizador.toString() !== req.user.id && req.user.tipo !== 'admin') {
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const estacaoInicio = aluguer.id_estacao_inicio || id_estacao_inicio || id_estacao_fim;
    if (!estacaoInicio) {
      return res.status(400).json({ error: 'Estação de início é obrigatória' });
    }

    const dataHoraFim = new Date();
    const duracao = Math.floor((dataHoraFim - aluguer.dataHoraInicio) / 60000); // em minutos

    // Criar histórico
    const historico = new HistoricoAluguer({
      id_utilizador: aluguer.id_utilizador,
      id_bicicleta: aluguer.id_bicicleta,
      id_estacao_inicio: estacaoInicio,
      id_estacao_fim,
      dataHoraInicio: aluguer.dataHoraInicio,
      dataHoraFim,
      duracao,
    });

    await historico.save();

    // Atualizar bicicleta
    const bicicleta = await Bicicleta.findById(aluguer.id_bicicleta);
    if (bicicleta) {
      bicicleta.id_estacao = id_estacao_fim;
      bicicleta.estado = 'disponível';
      await bicicleta.save();
    }

    // Remover aluguer ativo
    await AluguerAtivo.findByIdAndDelete(id_aluguer);

    res.json({ message: 'Bicicleta devolvida', historico });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/alugueres - Listar todos os ativos (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const alugueres = await AluguerAtivo.find()
      .populate('id_utilizador')
      .populate('id_bicicleta');
    res.json(alugueres);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
