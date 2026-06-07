const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// POST /api/auth/register
router.post(
  '/register',
  [
    body('nome').trim().notEmpty().withMessage('Nome é obrigatório'),
    body('email').isEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 6 }).withMessage('Password mínimo 6 caracteres'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { nome, email, password, tipo } = req.body;

      // Verificar se email já existe
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: 'Email já registado' });
      }

      // Criar novo utilizador
      const user = new User({
        nome,
        email,
        password,
        tipo: tipo || 'user',
      });

      await user.save();

      const token = jwt.sign(
        { id: user._id, nome: user.nome, tipo: user.tipo },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'Utilizador registado com sucesso',
        token,
        user: {
          id: user._id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('Password é obrigatória'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { email, password } = req.body;

      // Encontrar utilizador e selecionar password
      const user = await User.findOne({ email }).select('+password');

      if (!user) {
        return res.status(401).json({ error: 'Email ou password incorretos' });
      }

      // Verificar se utilizador está ativo
      if (!user.ativo) {
        return res.status(401).json({ error: 'Utilizador desativado' });
      }

      // Comparar password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Email ou password incorretos' });
      }

      // Gerar JWT
      const token = jwt.sign(
        { id: user._id, nome: user.nome, tipo: user.tipo },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login realizado com sucesso',
        token,
        user: {
          id: user._id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

module.exports = router;
