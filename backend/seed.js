require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const connectDB = require('./config/db');

// Importar modelos
const User = require('./models/User');
const Estacao = require('./models/Estacao');
const Bicicleta = require('./models/Bicicleta');
const AluguerAtivo = require('./models/AluguerAtivo');
const HistoricoAluguer = require('./models/HistoricoAluguer');
const ReportAvaria = require('./models/ReportAvaria');

const seedDatabase = async () => {
  try {
    console.log('🌱 Iniciando seeding da base de dados...\n');

    // Conectar BD
    await connectDB();

    // Limpar coleções
    console.log('🧹 Limpando coleções...');
    await User.deleteMany({});
    await Estacao.deleteMany({});
    await Bicicleta.deleteMany({});
    await AluguerAtivo.deleteMany({});
    await HistoricoAluguer.deleteMany({});
    await ReportAvaria.deleteMany({});
    console.log('✅ Coleções limpas\n');

    // Criar utilizadores
    console.log('👥 Criando utilizadores...');
    const users = await User.create([
      {
        nome: 'Administrador',
        email: 'admin@bikeshare.com',
        password: 'admin123',
        tipo: 'admin',
        ativo: true,
      },
      {
        nome: 'João Silva',
        email: 'user@bikeshare.com',
        password: 'user123',
        tipo: 'user',
        ativo: true,
      },
      {
        nome: 'Maria Santos',
        email: 'maria.santos@bikeshare.com',
        password: 'password123',
        tipo: 'user',
        ativo: true,
      },
      {
        nome: 'Pedro Oliveira',
        email: 'pedro.oliveira@bikeshare.com',
        password: 'password123',
        tipo: 'user',
        ativo: true,
      },
      {
        nome: 'Ana Costa',
        email: 'ana.costa@bikeshare.com',
        password: 'password123',
        tipo: 'user',
        ativo: false,
      },
    ]);
    console.log(`✅ ${users.length} utilizadores criados\n`);

    // Criar estações
    console.log('🏢 Criando estações...');
    const estacoes = await Estacao.create([
      {
        nome: 'Estação Centro',
        capacidade: 20,
        endereco: 'Praça da República',
        latitude: 41.1579,
        longitude: -8.6291,
      },
      {
        nome: 'Estação Parque',
        capacidade: 15,
        endereco: 'Parque Eduardo VII',
        latitude: 41.1534,
        longitude: -8.6574,
      },
      {
        nome: 'Estação Universidade',
        capacidade: 25,
        endereco: 'Campus Universitário',
        latitude: 41.1626,
        longitude: -8.6514,
      },
      {
        nome: 'Estação Beira-Mar',
        capacidade: 30,
        endereco: 'Ribeira - Cais da Estação',
        latitude: 41.1413,
        longitude: -8.6269,
      },
    ]);
    console.log(`✅ ${estacoes.length} estações criadas\n`);

    // Criar bicicletas
    console.log('🚴 Criando bicicletas...');
    const bicicletas = await Bicicleta.create([
      {
        codigo: 'B001',
        modelo: 'Mountain Pro',
        estado: 'disponível',
        id_estacao: estacoes[0]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B002',
        modelo: 'City Comfort',
        estado: 'manutenção',
        id_estacao: estacoes[0]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B003',
        modelo: 'Urban Speed',
        estado: 'disponível',
        id_estacao: estacoes[1]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B004',
        modelo: 'Mountain Pro',
        estado: 'reservado',
        id_estacao: estacoes[1]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B005',
        modelo: 'City Comfort',
        estado: 'disponível',
        id_estacao: estacoes[2]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B006',
        modelo: 'Urban Speed',
        estado: 'avariado',
        id_estacao: estacoes[2]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B007',
        modelo: 'Mountain Pro',
        estado: 'em_uso',
        id_estacao: estacoes[3]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
      {
        codigo: 'B008',
        modelo: 'City Comfort',
        estado: 'disponível',
        id_estacao: estacoes[3]._id,
        ultimaManutencao: faker.date.recent({ days: 60 }),
      },
    ]);
    console.log(`✅ ${bicicletas.length} bicicletas criadas\n`);

    // Criar histórico de alugueres
    console.log('📋 Criando histórico de alugueres...');
    const historicos = await HistoricoAluguer.create([
      {
        id_utilizador: users[1]._id, // João Silva
        id_bicicleta: bicicletas[0]._id,
        id_estacao_inicio: estacoes[0]._id,
        id_estacao_fim: estacoes[1]._id,
        dataHoraInicio: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 32 * 60 * 1000),
        duracao: 32,
      },
      {
        id_utilizador: users[1]._id, // João Silva
        id_bicicleta: bicicletas[2]._id,
        id_estacao_inicio: estacoes[1]._id,
        id_estacao_fim: estacoes[0]._id,
        dataHoraInicio: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 48 * 60 * 1000),
        duracao: 48,
      },
      {
        id_utilizador: users[1]._id, // João Silva
        id_bicicleta: bicicletas[0]._id,
        id_estacao_inicio: estacoes[2]._id,
        id_estacao_fim: estacoes[3]._id,
        dataHoraInicio: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 52 * 60 * 1000),
        duracao: 52,
      },
      {
        id_utilizador: users[1]._id, // João Silva
        id_bicicleta: bicicletas[2]._id,
        id_estacao_inicio: estacoes[3]._id,
        id_estacao_fim: estacoes[1]._id,
        dataHoraInicio: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 41 * 60 * 1000),
        duracao: 41,
      },
      {
        id_utilizador: users[1]._id, // João Silva
        id_bicicleta: bicicletas[4]._id,
        id_estacao_inicio: estacoes[0]._id,
        id_estacao_fim: estacoes[2]._id,
        dataHoraInicio: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000 + 38 * 60 * 1000),
        duracao: 38,
      },
      {
        id_utilizador: users[2]._id,
        id_bicicleta: bicicletas[4]._id,
        id_estacao_inicio: estacoes[2]._id,
        id_estacao_fim: estacoes[0]._id,
        dataHoraInicio: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 26 * 60 * 1000),
        duracao: 26,
      },
      {
        id_utilizador: users[3]._id,
        id_bicicleta: bicicletas[7]._id,
        id_estacao_inicio: estacoes[3]._id,
        id_estacao_fim: estacoes[1]._id,
        dataHoraInicio: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 54 * 60 * 1000),
        duracao: 54,
      },
      {
        id_utilizador: users[4]._id,
        id_bicicleta: bicicletas[3]._id,
        id_estacao_inicio: estacoes[1]._id,
        id_estacao_fim: estacoes[3]._id,
        dataHoraInicio: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        dataHoraFim: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 + 39 * 60 * 1000),
        duracao: 39,
      },
    ]);
    console.log(`✅ ${historicos.length} históricos criados\n`);

    // Criar 1 aluguer ativo
    console.log('🔄 Criando aluguer ativo...');
    const aluguerAtivo = await AluguerAtivo.create({
      id_utilizador: users[1]._id, // João Silva
      id_bicicleta: bicicletas[6]._id, // B007
      dataHoraInicio: new Date(),
      dataHoraFimPrevista: new Date(Date.now() + 60 * 60 * 1000), // 1 hora
    });

    // Atualizar bicicleta para em_uso
    await Bicicleta.findByIdAndUpdate(bicicletas[6]._id, { estado: 'em_uso' });
    console.log('✅ 1 aluguer ativo criado\n');

    // Criar relatórios de manutenção
    console.log('🔧 Criando relatórios de manutenção...');
    const reports = await ReportAvaria.create([
      {
        id_bicicleta: bicicletas[0]._id,
        id_utilizador: users[1]._id, // João Silva
        descricao: 'Pneu furado na frente',
        prioridade: 'alta',
        estado: 'pendente',
        dataReport: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        id_bicicleta: bicicletas[1]._id,
        id_utilizador: users[1]._id, // João Silva
        descricao: 'Corrente com ruído',
        prioridade: 'média',
        estado: 'em_andamento',
        dataReport: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        id_bicicleta: bicicletas[2]._id,
        id_utilizador: users[2]._id,
        descricao: 'Corrente com problema',
        prioridade: 'baixa',
        estado: 'resolvido',
        dataReport: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        id_bicicleta: bicicletas[5]._id,
        id_utilizador: users[3]._id,
        descricao: 'Travão traseiro desajustado',
        prioridade: 'média',
        estado: 'pendente',
        dataReport: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    ]);
    console.log(`✅ ${reports.length} relatórios criados\n`);

    // Resumo final
    console.log('═══════════════════════════════════════════');
    console.log('✅ SEEDING CONCLUÍDO COM SUCESSO!');
    console.log('═══════════════════════════════════════════\n');
    console.log('📊 RESUMO:');
    console.log(`  • Utilizadores: ${users.length}`);
    console.log(`  • Estações: ${estacoes.length}`);
    console.log(`  • Bicicletas: ${bicicletas.length}`);
    console.log(`  • Históricos: ${historicos.length}`);
    console.log(`  • Alugueres Ativos: 1`);
    console.log(`  • Reports de Manutenção: ${reports.length}\n`);
    console.log('🔐 CREDENCIAIS DE TESTE:');
    console.log('  Admin:  admin@bikeshare.com / admin123');
    console.log('  User:   user@bikeshare.com / user123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao fazer seed:', error.message);
    process.exit(1);
  }
};

// Executar seeding
seedDatabase();
