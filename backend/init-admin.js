require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');

const initAdmin = async () => {
  try {
    await connectDB();

    const adminExiste = await User.findOne({ tipo: 'admin' });

    if (adminExiste) {
      console.log(`✅ Admin já existe: ${adminExiste.email}`);
      process.exit(0);
    }

    await User.create({
      nome: 'Administrador',
      email: 'admin@bikeshare.com',
      password: 'admin123',
      tipo: 'admin',
      ativo: true,
    });

    console.log('✅ Admin criado com sucesso!');
    console.log('   Email:    admin@bikeshare.com');
    console.log('   Password: admin123');
    console.log('\n⚠️  Muda a password após o primeiro login.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro:', error.message);
    process.exit(1);
  }
};

initAdmin();
