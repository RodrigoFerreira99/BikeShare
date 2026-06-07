# BikeShare Backend API

API RESTful para gestão de bicicletas comunitárias — projeto académico ESMAD.

---

## Início Rápido

```bash
# 1. Instalar dependências
npm install

# 2a. Primeira vez — criar só o admin (não apaga dados existentes)
npm run init

# 2b. OU recomeçar do zero com dados de teste
npm run seed

# 3. Iniciar em modo desenvolvimento (com auto-reload)
npm run dev
```

API disponível em `http://localhost:5000`

> **`npm run init`** — cria o admin se não existir. Dados reais ficam intactos.  
> **`npm run seed`** — apaga **tudo** e insere dados de teste. Usar só para testes.

---

## Credenciais de Teste

Após `npm run seed`:

| Tipo  | Email                        | Password   |
|-------|------------------------------|------------|
| Admin | `admin@bikeshare.com`        | `admin123` |
| User  | `user@bikeshare.com`         | `user123`  |
| User  | `maria.santos@bikeshare.com` | `password123` |
| User  | `pedro.oliveira@bikeshare.com` | `password123` |

---

## Erros Comuns e Soluções

### Porta 5000 ocupada — `EADDRINUSE: address already in use :::5000`

Significa que há um processo anterior ainda a correr. Para resolver:

**Windows (PowerShell):**
```powershell
# 1. Ver qual processo está na porta 5000 (anota o PID na coluna da direita)
netstat -ano | findstr :5000

# 2. Matar o processo (substitui XXXX pelo PID)
Stop-Process -Id XXXX -Force

# 3. Confirmar que ficou livre (não deve aparecer nada com LISTENING)
netstat -ano | findstr :5000
```

**Mac/Linux:**
```bash
# 1. Ver qual processo está na porta 5000
lsof -i :5000

# 2. Matar o processo (substitui XXXX pelo PID)
kill -9 XXXX
```

Depois corre `npm run dev` normalmente.

---

### MongoDB não liga — `MongooseServerSelectionError` / `Cannot connect to MongoDB`

```bash
# Verificar se o MongoDB local está a correr
mongod

# Em alternativa, confirmar que o MONGO_URI no ficheiro .env está correto
# Exemplo para MongoDB Atlas:
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/
```

Se usas MongoDB Atlas, verifica também se o IP está autorizado em *Network Access*.

---

### Dashboard mostra 0 dados após `npm run seed`

O seed apaga e recria todos os utilizadores. O token guardado no browser aponta para  
um utilizador que já não existe, por isso as queries devolvem vazio.

**Solução:** Faz logout no frontend (secção Perfil → "Terminar Sessão") e volta a fazer login.

---

### Porta do frontend ocupada — Vite muda de porta automaticamente

O Vite tenta a porta 5173. Se estiver ocupada, salta para 5174, 5175, etc.  
O proxy para a API continua a funcionar independentemente da porta.

**Para forçar a porta 5173:**
```bash
# Matar o processo na porta 5173 (Windows)
netstat -ano | findstr :5173
Stop-Process -Id XXXX -Force
```

---

### Seed falha com erro de validação ou duplicado

```bash
# O seed limpa tudo antes de inserir — se falhar a meio pode ficar em estado inconsistente.
# Corre o seed novamente:
npm run seed

# Se persistir, verifica a ligação MongoDB no Compass e limpa as collections manualmente.
```

---

### Token inválido / sessão expirada — `401 Unauthorized`

O token JWT expira ao fim de 7 dias. O frontend faz logout automático quando isso acontece.  
Se precisares de testar sem esperar, corre `npm run seed` e faz login novamente.

---

## Rotas da API

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Registar novo utilizador |
| POST | `/api/auth/login` | Login — devolve JWT |

### Utilizadores *(Admin)*
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/users` | Listar todos |
| GET | `/api/users/:id` | Ver um utilizador |
| PUT | `/api/users/:id` | Editar |
| PATCH | `/api/users/:id/toggle` | Ativar/Desativar |
| DELETE | `/api/users/:id` | Remover |

### Bicicletas
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/bicicletas` | Listar (aceita `?estado=`) |
| GET | `/api/bicicletas/:id` | Ver uma |
| POST | `/api/bicicletas` | Criar *(Admin)* |
| PATCH | `/api/bicicletas/:id/estado` | Atualizar estado *(Admin)* |
| DELETE | `/api/bicicletas/:id` | Remover *(Admin)* |

### Estações
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/estacoes` | Listar com contagem de bicicletas |
| GET | `/api/estacoes/:id` | Ver uma |
| POST | `/api/estacoes` | Criar *(Admin)* |
| PUT | `/api/estacoes/:id` | Editar *(Admin)* |

### Alugueres
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/alugueres/meu` | Aluguer ativo do utilizador *(Protegido)* |
| POST | `/api/alugueres/reservar` | Reservar bicicleta *(Protegido)* |
| DELETE | `/api/alugueres/cancelar/:id` | Cancelar reserva *(Protegido)* |
| POST | `/api/alugueres/devolver` | Devolver bicicleta *(Protegido)* |
| GET | `/api/alugueres` | Listar todos os ativos *(Admin)* |

### Histórico
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/historico` | Histórico do utilizador *(Protegido)* |
| GET | `/api/historico/all` | Histórico global *(Admin)* |

### Manutenção
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/manutencao` | Reports do utilizador *(Protegido)* |
| GET | `/api/manutencao/all` | Todos os reports *(Admin)* |
| POST | `/api/manutencao` | Criar report *(Protegido)* |
| PATCH | `/api/manutencao/:id/estado` | Mudar estado *(Admin)* |

---

## Autenticação

Todas as rotas protegidas precisam do header:

```
Authorization: Bearer <JWT_TOKEN>
```

Exemplo com curl:
```bash
# 1. Login para obter token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@bikeshare.com", "password": "admin123"}'

# Resposta:
# {
#   "message": "Login realizado com sucesso",
#   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
#   "user": { "id": "...", "nome": "Administrador", "tipo": "admin" }
# }

# 2. Usar o token em pedidos protegidos
curl http://localhost:5000/api/bicicletas \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Middleware de Autenticação

### `verifyToken`
Valida o JWT e verifica se o utilizador ainda existe na base de dados.  
Devolve `401` se o token for inválido, expirado, ou o utilizador tiver sido eliminado.

```javascript
router.get('/rota-protegida', verifyToken, (req, res) => {
  console.log(req.user) // { id, nome, tipo }
})
```

### `isAdmin`
Verifica se `req.user.tipo === 'admin'`. Usar sempre após `verifyToken`.

```javascript
router.post('/criar', verifyToken, isAdmin, (req, res) => {
  // Só admin pode aceder
})
```

---

## Modelos de Dados

### User
```javascript
{
  nome: String,
  email: String (unique),
  password: String (hashed),
  tipo: 'user' | 'admin',
  ativo: Boolean,
  createdAt: Date
}
```

### Bicicleta
```javascript
{
  codigo: String (unique),
  modelo: 'Mountain Pro' | 'City Comfort' | 'Urban Speed',
  estado: 'disponível' | 'em_uso' | 'manutenção' | 'avariado' | 'reservado',
  id_estacao: ObjectId (ref: Estacao),
  ultimaManutencao: Date
}
```

### AluguerAtivo
```javascript
{
  id_utilizador: ObjectId (ref: User),
  id_bicicleta: ObjectId (ref: Bicicleta, unique),
  dataHoraInicio: Date,
  dataHoraFimPrevista: Date
}
```

### HistoricoAluguer
```javascript
{
  id_utilizador: ObjectId,
  id_bicicleta: ObjectId,
  id_estacao_inicio: ObjectId,
  id_estacao_fim: ObjectId,
  dataHoraInicio: Date,
  dataHoraFim: Date,
  duracao: Number (minutos)
}
```

### ReportAvaria
```javascript
{
  id_bicicleta: ObjectId,
  id_utilizador: ObjectId,
  descricao: String,
  prioridade: 'alta' | 'média' | 'baixa',
  estado: 'pendente' | 'em_andamento' | 'resolvido',
  dataReport: Date
}
```

---

## Segurança

- Passwords hasheadas com bcryptjs (10 salt rounds)
- JWT com expiração de 7 dias
- Token validado contra a base de dados em cada pedido (evita tokens de utilizadores eliminados)
- Validação de inputs com express-validator
- CORS configurado
- Proteção por role (admin/user)
- Campos sensíveis não retornados nas respostas

---

## Dependências

| Pacote | Uso |
|--------|-----|
| `express` | Framework HTTP |
| `mongoose` | ODM para MongoDB |
| `jsonwebtoken` | JWT para autenticação |
| `bcryptjs` | Hash seguro de passwords |
| `cors` | CORS middleware |
| `dotenv` | Variáveis de ambiente |
| `express-validator` | Validação de inputs |
| `@faker-js/faker` | Geração de dados de teste |
| `nodemon` | Auto-reload em desenvolvimento |

---

## Estrutura de Ficheiros

```
backend/
├── server.js          # Express app e mounting de rotas
├── seed.js            # Script de dados de teste
├── .env               # Variáveis de ambiente (não commitar)
├── config/
│   └── db.js          # Ligação Mongoose
├── middleware/
│   └── auth.js        # verifyToken + isAdmin
├── models/            # Mongoose schemas (6 ficheiros)
│   ├── User.js
│   ├── Bicicleta.js
│   ├── Estacao.js
│   ├── AluguerAtivo.js
│   ├── HistoricoAluguer.js
│   └── ReportAvaria.js
└── routes/            # Rotas da API (7 ficheiros)
    ├── auth.js
    ├── users.js
    ├── bicicletas.js
    ├── estacoes.js
    ├── alugueres.js
    ├── historico.js
    └── manutencao.js
```

---

**BikeShare Backend v1.0** | Projeto Académico ESMAD
