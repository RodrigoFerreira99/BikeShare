#!/bin/bash

echo "🚀 BikeShare - Instalação Rápida"
echo "=================================="
echo ""

# Verificar dependências
echo "✓ Verificando dependências..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Instale de https://nodejs.org"
    exit 1
fi

if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB não está no PATH. Certifique-se que MongoDB está instalado e a correr."
    echo "   Você pode usar MongoDB Atlas também (nuvem)"
fi

echo "✅ Node.js: $(node -v)"
echo ""

# Backend
echo "📦 Backend - Instalando dependências..."
cd backend
npm install --legacy-peer-deps
echo "✅ Backend pronto"
echo ""

# Seed
echo "🌱 Seeding da base de dados..."
npm run seed
echo "✅ Seed completo"
echo ""

# Frontend
echo "📦 Frontend - Instalando dependências..."
cd ../frontend
npm install --legacy-peer-deps
echo "✅ Frontend pronto"
echo ""

echo ""
echo "🎉 Instalação completa!"
echo ""
echo "📝 PRÓXIMOS PASSOS:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd backend"
echo "  npm run dev"
echo "  → Servidor em http://localhost:5000"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd frontend"
echo "  npm run dev"
echo "  → App em http://localhost:5173"
echo ""
echo "🔐 CREDENCIAIS DE TESTE:"
echo "  Admin:  admin@bikeshare.com / admin123"
echo "  User:   user@bikeshare.com  / user123"
echo ""
