require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Importar rotas
const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const bicicletasRoutes = require('./routes/bicicletas');
const estacoeRoutes = require('./routes/estacoes');
const alugueresRoutes = require('./routes/alugueres');
const historicoRoutes = require('./routes/historico');
const manutencaoRoutes = require('./routes/manutencao');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectar BD
connectDB();

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/bicicletas', bicicletasRoutes);
app.use('/api/estacoes', estacoeRoutes);
app.use('/api/alugueres', alugueresRoutes);
app.use('/api/historico', historicoRoutes);
app.use('/api/manutencao', manutencaoRoutes);

// Rota de teste
app.get('/', (req, res) => {
  res.json({ message: 'BikeShare API v1.0' });
});

// Tratamento de erros 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Iniciar servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚴 BikeShare API rodando em http://localhost:${PORT}`);
});
