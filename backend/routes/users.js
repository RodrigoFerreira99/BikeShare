const express = require('express');
const router = express.Router();
const { verifyToken, isAdmin } = require('../middleware/auth');
const User = require('../models/User');

// GET /api/users - Listar todos (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/users/:id - Ver um utilizador
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'Utilizador não encontrado' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/users/:id - Editar dados (admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { nome, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { nome, email },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Utilizador não encontrado' });
    }

    res.json({ message: 'Utilizador atualizado', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/users/:id/toggle - Ativar/Desativar (admin only)
router.patch('/:id/toggle', verifyToken, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Utilizador não encontrado' });
    }

    user.ativo = !user.ativo;
    await user.save();

    res.json({ message: `Utilizador ${user.ativo ? 'ativado' : 'desativado'}`, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/users/:id/password - Alterar password (próprio utilizador)
router.put('/:id/password', verifyToken, async (req, res) => {
  try {
    if (req.user.id !== req.params.id && req.user.tipo !== 'admin') {
      return res.status(403).json({ error: 'Sem permissão' });
    }

    const { passwordAtual, novaPassword } = req.body;
    if (!passwordAtual || !novaPassword) {
      return res.status(400).json({ error: 'Campos obrigatórios em falta' });
    }

    const user = await User.findById(req.params.id).select('+password');
    if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });

    const valida = await user.comparePassword(passwordAtual);
    if (!valida) return res.status(401).json({ error: 'Password atual incorreta' });

    user.password = novaPassword;
    await user.save();

    res.json({ message: 'Password alterada com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/users/:id - Remover (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'Utilizador não encontrado' });
    }
    res.json({ message: 'Utilizador removido' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
