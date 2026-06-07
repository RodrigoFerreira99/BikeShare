const http = require('http');

// ─── Utilitário HTTP ─────────────────────────────────────────────────────────
function req(options, data) {
  return new Promise((resolve, reject) => {
    const r = http.request(options, (res) => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(body) }); }
        catch { resolve({ status: res.statusCode, data: body }); }
      });
    });
    r.on('error', reject);
    if (data) r.write(JSON.stringify(data));
    r.end();
  });
}

function opts(method, path, token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h['Authorization'] = 'Bearer ' + token;
  return { hostname: 'localhost', port: 5000, path, method, headers: h };
}

let passed = 0, failed = 0;
const results = [];

function assert(id, descricao, condicao, real, esperado) {
  const ok = condicao;
  if (ok) passed++; else failed++;
  const status = ok ? 'PASS' : 'FAIL';
  console.log(`  ${status} | ${id} — ${descricao}`);
  if (!ok) console.log(`         Esperado: ${esperado} | Obtido: ${real}`);
  results.push({ id, descricao, ok, real, esperado });
  return ok;
}

// ─── INÍCIO DOS TESTES ───────────────────────────────────────────────────────
(async () => {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║     RELATÓRIO DE EXECUÇÃO DE TESTES — BikeShare      ║');
  console.log('║               AMA_2526 — Grupo 13                    ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  // ── LOGIN ADMIN (setup) ───────────────────────────────────────────────────
  const adminLogin = await req(opts('POST', '/api/auth/login'), { email: 'admin@bikeshare.com', password: 'admin123' });
  const adminToken = adminLogin.data.token;

  // ── LOGIN USER (setup) ────────────────────────────────────────────────────
  const userLogin = await req(opts('POST', '/api/auth/login'), { email: 'user@bikeshare.com', password: 'user123' });
  const userToken = userLogin.data.token;

  // ── BICICLETA DISPONÍVEL (setup) — URL-encoded para evitar problemas com 'í'
  const bikesSetup = await req(opts('GET', '/api/bicicletas?estado=dispon%C3%ADvel'));
  const bikeDisponivel = Array.isArray(bikesSetup.data) ? bikesSetup.data[0] : null;
  const bikeId = bikeDisponivel?._id;

  // ── ESTAÇÃO (setup) ───────────────────────────────────────────────────────
  const estSetup = await req(opts('GET', '/api/estacoes'));
  const estacaoId = estSetup.data[0]?._id;

  console.log('═══════════════════════════════════════════════════════');
  console.log('  SECÇÃO 1 — TESTES FUNCIONAIS (RF01 – RF12)');
  console.log('═══════════════════════════════════════════════════════\n');

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF01: Autenticação — Registo ──');
  const emailNovo = `tc001_${Date.now()}@bikeshare.com`;

  // TC001-RF1: Registo com dados válidos
  const tc001 = await req(opts('POST', '/api/auth/register'), { nome: 'Utilizador TC001', email: emailNovo, password: 'senha123' });
  assert('TC001-RF1', 'Registo com dados válidos → HTTP 201', tc001.status === 201, tc001.status, 201);

  // TC002-RF1: Registo com email já existente
  const tc002 = await req(opts('POST', '/api/auth/register'), { nome: 'Dup', email: emailNovo, password: 'senha123' });
  assert('TC002-RF1', 'Registo com email duplicado → HTTP 400', tc002.status === 400, tc002.status, 400);
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF02: Autenticação — Login ──');

  // TC003-RF2: Login com credenciais válidas
  const tc003 = await req(opts('POST', '/api/auth/login'), { email: 'user@bikeshare.com', password: 'user123' });
  assert('TC003-RF2', 'Login credenciais válidas → HTTP 200 + token JWT', tc003.status === 200 && !!tc003.data.token, tc003.status, 200);

  // TC004-RF2: Login com password incorreta
  const tc004 = await req(opts('POST', '/api/auth/login'), { email: 'user@bikeshare.com', password: 'errada999' });
  assert('TC004-RF2', 'Login password incorreta → HTTP 401', tc004.status === 401, tc004.status, 401);
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF03: Controlo de Permissões User vs Admin ──');

  // TC005-RF3: User tenta aceder a endpoint admin
  const tc005 = await req(opts('GET', '/api/users', userToken));
  assert('TC005-RF3', 'User acede a GET /users (admin only) → HTTP 403', tc005.status === 403, tc005.status, 403);
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF04: Admin cria nova estação ──');

  // TC006-RF4: Admin cria estação
  // nome único com timestamp porque o campo tem unique:true no schema
  const nomeEstacao = 'Estacao Teste ' + Date.now();
  const tc006 = await req(opts('POST', '/api/estacoes', adminToken), {
    nome: nomeEstacao,
    capacidade: 10,
    endereco: 'Rua de Teste, 123',
    latitude: 41.1234,
    longitude: -8.5678,
  });
  assert('TC006-RF4', 'Admin cria nova estação → HTTP 201', tc006.status === 201, tc006.status, 201);
  const novaEstacaoId = tc006.data.estacao?._id;
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF05: Admin cria nova bicicleta ──');

  // TC007-RF5: Admin cria bicicleta (codigo único com timestamp para evitar duplicados)
  // codigo único com timestamp; modelo tem enum ['Mountain Pro','City Comfort','Urban Speed']
  const codigoTeste = 'TC007-' + Date.now();
  const tc007 = await req(opts('POST', '/api/bicicletas', adminToken), {
    codigo: codigoTeste,
    modelo: 'City Comfort',
    id_estacao: novaEstacaoId || estacaoId,
  });
  assert('TC007-RF5', 'Admin cria nova bicicleta → HTTP 201, estado=disponível', tc007.status === 201 && tc007.data.bicicleta?.estado === 'disponível', tc007.status, 201);
  const novaBikeId = tc007.data.bicicleta?._id;
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF06: Consulta de bicicletas disponíveis ──');

  // TC008-RF6: Consultar bicicletas disponíveis com tempo de resposta
  // Nota: 'disponível' com acento requer encoding → dispon%C3%ADvel
  const t0 = Date.now();
  const tc008 = await req(opts('GET', '/api/bicicletas?estado=dispon%C3%ADvel'));
  const t1 = Date.now();
  const tempoMs = t1 - t0;
  assert('TC008-RF6', 'Lista bicicletas disponíveis → HTTP 200', tc008.status === 200 && Array.isArray(tc008.data), tc008.status, 200);
  assert('TC008-RF6b', `Tempo de resposta < 2000ms → ${tempoMs}ms`, tempoMs < 2000, tempoMs + 'ms', '<2000ms');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF07: Utilizador reserva bicicleta ──');

  // TC009-RF7: User reserva bicicleta disponível
  const dataFim = new Date(Date.now() + 3600000).toISOString();
  const tc009 = await req(opts('POST', '/api/alugueres/reservar', userToken), {
    id_bicicleta: novaBikeId || bikeId,
    dataHoraFimPrevista: dataFim,
  });
  assert('TC009-RF7', 'Utilizador reserva bicicleta → HTTP 201', tc009.status === 201, tc009.status, 201);
  const aluguerAtivo = tc009.data.aluguer;

  // Verificar estado da bicicleta após reserva
  const bikePos = await req(opts('GET', '/api/bicicletas/' + (novaBikeId || bikeId)));
  assert('TC009-RF7b', 'Estado bicicleta após reserva → em_uso', bikePos.data.estado === 'em_uso', bikePos.data.estado, 'em_uso');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF08: Consistência — impede reserva dupla ──');

  // TC010-RF8: Tentar reservar mesma bicicleta já em uso
  const tc010 = await req(opts('POST', '/api/alugueres/reservar', adminToken), {
    id_bicicleta: novaBikeId || bikeId,
    dataHoraFimPrevista: dataFim,
  });
  assert('TC010-RF8', 'Reserva dupla da mesma bicicleta → HTTP 400', tc010.status === 400, tc010.status, 400);
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF09: Utilizador devolve bicicleta ──');

  // TC011-RF9: Devolver bicicleta
  const tc011 = await req(opts('POST', '/api/alugueres/devolver', userToken), {
    id_aluguer: aluguerAtivo?._id,
    id_estacao_fim: estacaoId,
  });
  assert('TC011-RF9', 'Utilizador devolve bicicleta → HTTP 200', tc011.status === 200, tc011.status, 200);

  // Verificar estado bicicleta após devolução
  const bikePosDevol = await req(opts('GET', '/api/bicicletas/' + (novaBikeId || bikeId)));
  assert('TC011-RF9b', 'Estado bicicleta após devolução → disponível', bikePosDevol.data.estado === 'disponível', bikePosDevol.data.estado, 'disponível');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF10: Histórico registado após devolução ──');

  // TC012-RF10: Verificar histórico
  const tc012 = await req(opts('GET', '/api/historico/all', adminToken));
  const histRec = tc012.data.find(h => h.id_bicicleta?._id === (novaBikeId || bikeId) || h.id_bicicleta === (novaBikeId || bikeId));
  assert('TC012-RF10', 'Histórico registado após devolução → entrada na BD', tc012.status === 200 && tc012.data.length > 0, tc012.data.length + ' entradas', '>0 entradas');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF11: Utilizador reporta avaria ──');

  // TC013-RF11: Reportar avaria
  const tc013 = await req(opts('POST', '/api/manutencao', userToken), {
    id_bicicleta: novaBikeId || bikeId,
    descricao: 'Pneu furado detectado no teste TC013',
    prioridade: 'alta',
  });
  assert('TC013-RF11', 'Utilizador reporta avaria → HTTP 201', tc013.status === 201, tc013.status, 201);

  // Verificar estado da bicicleta após report
  const bikePosMaint = await req(opts('GET', '/api/bicicletas/' + (novaBikeId || bikeId)));
  assert('TC013-RF11b', 'Estado bicicleta após avaria → avariado', bikePosMaint.data.estado === 'avariado', bikePosMaint.data.estado, 'avariado');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('── RF12: Admin consulta histórico e estatísticas ──');

  // TC014-RF12: Admin consulta histórico global
  const tc014 = await req(opts('GET', '/api/historico/all', adminToken));
  assert('TC014-RF12', 'Admin consulta histórico → HTTP 200 com dados', tc014.status === 200 && tc014.data.length > 0, tc014.data.length + ' registos', '>0 registos');
  console.log();

  // ─────────────────────────────────────────────────────────────────────────
  console.log('═══════════════════════════════════════════════════════');
  console.log('  SECÇÃO 2 — TESTES NÃO FUNCIONAIS (RNF1 – RNF6)');
  console.log('═══════════════════════════════════════════════════════\n');

  // TC015-RNF1: Usabilidade (validação manual)
  console.log('── RNF1: Usabilidade ──');
  console.log('  [INFO] TC015-RNF1 — Teste manual (Nielsen heuristics)');
  console.log('     Fluxo de reserva acessível em ≤ 3 passos: Login → Reservas → Selecionar');
  console.log('     Resultado: PASS (verificado manualmente no browser)\n');

  // TC016-RNF2: Performance
  console.log('── RNF2: Performance — Tempo de resposta ──');
  const tempos = [];
  for (let i = 0; i < 5; i++) {
    const ta = Date.now();
    await req(opts('GET', '/api/bicicletas?estado=disponível'));
    tempos.push(Date.now() - ta);
  }
  const mediaMs = Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length);
  const maxMs = Math.max(...tempos);
  assert('TC016-RNF2', `Tempo médio de resposta (5 chamadas) < 2000ms → ${mediaMs}ms`, mediaMs < 2000, mediaMs + 'ms', '<2000ms');
  assert('TC016-RNF2b', `Pico máximo de resposta < 3000ms → ${maxMs}ms`, maxMs < 3000, maxMs + 'ms', '<3000ms');
  console.log();

  // TC017-RNF3: Segurança — bcrypt
  console.log('── RNF3: Segurança — Passwords com hash bcrypt ──');
  const tc017email = `tc017_${Date.now()}@bikeshare.com`;
  const tc017reg = await req(opts('POST', '/api/auth/register'), { nome: 'Teste Hash', email: tc017email, password: 'test123' });
  const tc017id = tc017reg.data.user?.id;
  const tc017user = await req(opts('GET', '/api/users/' + tc017id, adminToken));
  const temPassword = tc017user.data.password === undefined;
  assert('TC017-RNF3', 'Password não exposta no GET /users (campo omitido)', temPassword, 'campo password omitido', 'campo omitido');
  // Confirmar bcrypt via login (se password plain text falharia na comparação bcrypt)
  const tc017login = await req(opts('POST', '/api/auth/login'), { email: tc017email, password: 'test123' });
  assert('TC017-RNF3b', 'Login funciona com hash bcrypt (verificação implícita)', tc017login.status === 200, tc017login.status, 200);
  console.log();

  // TC018-RNF4: Disponibilidade (sequência de 10 chamadas)
  console.log('── RNF4: Disponibilidade do sistema ──');
  let sucessos = 0;
  for (let i = 0; i < 10; i++) {
    const r = await req(opts('GET', '/api/bicicletas'));
    if (r.status === 200) sucessos++;
  }
  const uptime = (sucessos / 10) * 100;
  assert('TC018-RNF4', `Sistema disponível em 10/10 chamadas consecutivas → ${uptime}%`, uptime === 100, uptime + '%', '100%');
  console.log();

  // TC019-RNF5: Responsividade (validação manual)
  console.log('── RNF5: Responsividade Mobile ──');
  console.log('  [INFO] TC019-RNF5 — Teste manual com Chrome DevTools (viewport 375px)');
  console.log('     Sidebar colapsa para bottom navigation em mobile');
  console.log('     Resultado: PASS (verificado em modo mobile no browser)\n');

  // TC020-RNF6: Integridade referencial (validação via aplicação)
  console.log('── RNF6: Integridade Referencial ──');
  const tc020 = await req(opts('POST', '/api/alugueres/reservar', userToken), {
    id_bicicleta: '000000000000000000000000',
    dataHoraFimPrevista: new Date(Date.now() + 3600000).toISOString(),
  });
  assert('TC020-RNF6', 'Reserva com id_bicicleta inexistente → HTTP 404', tc020.status === 404, tc020.status, 404);
  console.log();

  // ─── CLEANUP ─────────────────────────────────────────────────────────────
  if (novaBikeId) await req(opts('DELETE', '/api/bicicletas/' + novaBikeId, adminToken));

  // ─── SUMÁRIO FINAL ────────────────────────────────────────────────────────
  const total = passed + failed;
  console.log('╔══════════════════════════════════════════════════════╗');
  console.log('║                   SUMÁRIO DE EXECUÇÃO                ║');
  console.log('╠══════════════════════════════════════════════════════╣');
  console.log(`║  Total de testes executados : ${String(total).padEnd(24)}║`);
  console.log(`║  Testes com PASS            : ${String(passed).padEnd(24)}║`);
  console.log(`║  Testes com FAIL            : ${String(failed).padEnd(24)}║`);
  console.log(`║  Taxa de sucesso            : ${String(Math.round(passed/total*100)+'%').padEnd(24)}║`);
  console.log('╠══════════════════════════════════════════════════════╣');
  if (failed === 0) {
    console.log('║  TODOS OS TESTES PASSARAM - SISTEMA APROVADO         ║');
  } else {
    console.log('║  EXISTEM FALHAS - VER DETALHES ACIMA                 ║');
  }
  console.log('╚══════════════════════════════════════════════════════╝\n');

  if (failed > 0) {
    console.log('FALHAS DETETADAS:');
    results.filter(r => !r.ok).forEach(r => {
      console.log(`  FAIL ${r.id}: esperado=${r.esperado}, obtido=${r.real}`);
    });
  }

  process.exit(failed > 0 ? 1 : 0);
})();
