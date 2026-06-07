const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const Estacao = require('../models/Estacao');
const Bicicleta = require('../models/Bicicleta');
const { body, validationResult } = require('express-validator');

// GET /api/estacoes - Listar todas com contagem de bicicletas
router.get('/', async (req, res) => {
  try {
    const estacoes = await Estacao.find();
    
    const estacoeComContagem = await Promise.all(
      estacoes.map(async (estacao) => {
        const bicicletas = await Bicicleta.find({ id_estacao: estacao._id });
        const estadosContagem = {
          disponível: bicicletas.filter(b => b.estado === 'disponível').length,
          em_uso: bicicletas.filter(b => b.estado === 'em_uso').length,
          manutenção: bicicletas.filter(b => b.estado === 'manutenção').length,
          avariado: bicicletas.filter(b => b.estado === 'avariado').length,
          reservado: bicicletas.filter(b => b.estado === 'reservado').length,
        };
        
        return {
          ...estacao.toObject(),
          bicicletasAtivas: bicicletas.length,
          estadosContagem,
        };
      })
    );

    res.json(estacoeComContagem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/estacoes/:id - Ver uma
router.get('/:id', async (req, res) => {
  try {
    const estacao = await Estacao.findById(req.params.id);
    if (!estacao) {
      return res.status(404).json({ error: 'Estação não encontrada' });
    }
    
    const bicicletas = await Bicicleta.find({ id_estacao: estacao._id });
    const estadosContagem = {
      disponível: bicicletas.filter(b => b.estado === 'disponível').length,
      em_uso: bicicletas.filter(b => b.estado === 'em_uso').length,
      manutenção: bicicletas.filter(b => b.estado === 'manutenção').length,
      avariado: bicicletas.filter(b => b.estado === 'avariado').length,
      reservado: bicicletas.filter(b => b.estado === 'reservado').length,
    };

    res.json({
      ...estacao.toObject(),
      bicicletasAtivas: bicicletas.length,
      estadosContagem,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/estacoes - Criar (admin only)
router.post(
  '/',
  verifyToken,
  isAdmin,
  [
    body('nome').notEmpty().withMessage('Nome é obrigatório'),
    body('capacidade').isInt({ min: 1 }).withMessage('Capacidade deve ser > 0'),
    body('endereco').notEmpty().withMessage('Endereço é obrigatório'),
    body('latitude').isFloat().withMessage('Latitude deve ser número'),
    body('longitude').isFloat().withMessage('Longitude deve ser número'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nome, capacidade, endereco, latitude, longitude } = req.body;
      const estacao = new Estacao({
        nome,
        capacidade,
        endereco,
        latitude,
        longitude,
      });
      await estacao.save();
      res.status(201).json({ message: 'Estação criada', estacao });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// PUT /api/estacoes/:id - Editar (admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { nome, capacidade, endereco, latitude, longitude } = req.body;
    const estacao = await Estacao.findByIdAndUpdate(
      req.params.id,
      { nome, capacidade, endereco, latitude, longitude },
      { new: true, runValidators: true }
    );

    if (!estacao) {
      return res.status(404).json({ error: 'Estação não encontrada' });
    }

    res.json({ message: 'Estação atualizada', estacao });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
