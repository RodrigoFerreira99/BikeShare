@echo off
echo 🚀 BikeShare - Instalacao Rapida
echo ==================================
echo.

echo Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js nao esta instalado. Instale de https://nodejs.org
    exit /b 1
)

echo ✅ Node.js OK
echo.

REM Backend
echo 📦 Backend - Instalando dependencias...
cd backend
call npm install
echo ✅ Backend pronto
echo.

REM Seed
echo 🌱 Seeding da base de dados...
call npm run seed
echo ✅ Seed completo
echo.

REM Frontend
echo 📦 Frontend - Instalando dependencias...
cd ..\frontend
call npm install
echo ✅ Frontend pronto
echo.

echo.
echo 🎉 Instalacao completa!
echo.
echo 📝 PROXIMOS PASSOS:
echo.
echo Terminal 1 - Backend:
echo   cd backend
echo   npm run dev
echo   → Servidor em http://localhost:5000
echo.
echo Terminal 2 - Frontend:
echo   cd frontend
echo   npm run dev
echo   → App em http://localhost:5173
echo.
echo 🔐 CREDENCIAIS DE TESTE:
echo   Admin:  admin@bikeshare.com / admin123
echo   User:   user@bikeshare.com  / user123
echo.
pause
