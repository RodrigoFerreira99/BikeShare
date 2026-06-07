const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const Bicicleta = require('../models/Bicicleta');
const { body, validationResult } = require('express-validator');

// GET /api/bicicletas - Listar todas (com filtro por estado)
router.get('/', async (req, res) => {
  try {
    const { estado } = req.query;
    const filter = estado ? { estado } : {};
    const bicicletas = await Bicicleta.find(filter).populate('id_estacao');
    res.json(bicicletas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/bicicletas/:id - Ver uma
router.get('/:id', async (req, res) => {
  try {
    const bicicleta = await Bicicleta.findById(req.params.id).populate('id_estacao');
    if (!bicicleta) {
      return res.status(404).json({ error: 'Bicicleta não encontrada' });
    }
    res.json(bicicleta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/bicicletas - Criar (admin only)
router.post(
  '/',
  verifyToken,
  isAdmin,
  [
    body('codigo').notEmpty().withMessage('Código é obrigatório'),
    body('modelo').notEmpty().withMessage('Modelo é obrigatório'),
    body('id_estacao').notEmpty().withMessage('Estação é obrigatória'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { codigo, modelo, id_estacao, estado } = req.body;
      const bicicleta = new Bicicleta({
        codigo,
        modelo,
        id_estacao,
        estado: estado || 'disponível',
      });
      await bicicleta.save();
      res.status(201).json({ message: 'Bicicleta criada', bicicleta });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// PATCH /api/bicicletas/:id/estado - Atualizar estado (admin only)
router.patch('/:id/estado', verifyToken, isAdmin, async (req, res) => {
  try {
    const { estado } = req.body;
    const bicicleta = await Bicicleta.findByIdAndUpdate(
      req.params.id,
      { estado },
      { new: true, runValidators: true }
    ).populate('id_estacao');

    if (!bicicleta) {
      return res.status(404).json({ error: 'Bicicleta não encontrada' });
    }

    res.json({ message: 'Estado atualizado', bicicleta });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/bicicletas/:id - Remover (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const bicicleta = await Bicicleta.findByIdAndDelete(req.params.id);
    if (!bicicleta) {
      return res.status(404).json({ error: 'Bicicleta não encontrada' });
    }
    res.json({ message: 'Bicicleta removida' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
