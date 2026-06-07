<template>
  <div class="app-layout">
    <Sidebar v-model="activeNav" @update:modelValue="updateNav" />

    <div class="main-content">
      <div class="container">
        <!-- Dashboard Section -->
        <div v-if="activeNav === 'dashboard'" class="section">
          <h1>Bem-vindo, Administrador!</h1>
          <p class="subtitle">Painel de Administração</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total de Estações</div>
                <div class="stat-value">{{ estacoes.length }}</div>
                <div class="stat-subtext">Capacidade: {{ totalCapacidade }} bicicletas</div>
              </div>
              <div class="stat-icon"><i class="fas fa-map-marker-alt"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Bicicletas Disponíveis</div>
                <div class="stat-value" style="color: var(--success)">{{ totalDisponivel }}</div>
                <div class="stat-subtext">{{ bicicletas.length }} no total</div>
              </div>
              <div class="stat-icon"><i class="fas fa-bicycle"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Em Uso</div>
                <div class="stat-value">{{ totalEmUso }}</div>
                <div class="stat-subtext">{{ alugueres.length }} aluguel(éis) ativo(s)</div>
              </div>
              <div class="stat-icon"><i class="fas fa-play"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Manutenção Pendente</div>
                <div class="stat-value" style="color: var(--warning)">
                  {{ reports.filter(r => r.estado === 'pendente').length }}
                </div>
                <div class="stat-subtext">{{ bicicletas.filter(b => b.estado === 'manutenção').length }} bicicletas</div>
              </div>
              <div class="stat-icon"><i class="fas fa-tools"></i></div>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="card">
              <h2>Estatísticas de Viagens</h2>
              <div class="stats-list">
                <div class="stat-row">
                  <span>Total de viagens</span>
                  <strong>{{ historicoTotal.length }}</strong>
                </div>
                <div class="stat-row">
                  <span>Tempo total</span>
                  <strong>{{ tempoTotalViagensAdmin }} horas</strong>
                </div>
                <div class="stat-row">
                  <span>Viagens hoje</span>
                  <strong>{{ viagensHoje }}</strong>
                </div>
                <div class="stat-row">
                  <span>Média por viagem</span>
                  <strong>{{ mediaViagem }} min</strong>
                </div>
              </div>
            </div>

            <div class="card">
              <h2>Estações com Mais Uso</h2>
              <div class="estacoes-uso">
                <div v-for="estacao in estacoesMaisUsadas" :key="estacao._id" class="uso-item">
                  <div class="uso-bar">
                    <div class="uso-label">
                      <span class="nome">{{ estacao.nome }}</span>
                      <span class="count">{{ estacao.uso }}x</span>
                    </div>
                    <div class="progress">
                      <div
                        class="progress-fill"
                        :style="{ width: (estacao.uso / maxUso) * 100 + '%' }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mapa Section (Admin) -->
        <Map v-if="activeNav === 'mapa'" />

        <!-- Estações Section (Admin) -->
        <div v-else-if="activeNav === 'estacoes'" class="section">
          <div class="section-header">
            <div>
              <h1>Gestão de Pontos de Recolha</h1>
              <p class="subtitle">Registar e gerir estações de bicicletas</p>
            </div>
            <button class="btn btn-primary" @click="showNovaEstacaoModal = true">
              + Adicionar Estação
            </button>
          </div>

          <div v-if="showNovaEstacaoModal" class="modal">
            <div class="modal-overlay" @click="showNovaEstacaoModal = false"></div>
            <div class="modal-content">
              <h2>Nova Estação</h2>
              <form @submit.prevent="criarEstacao">
                <div class="form-group">
                  <label>Nome</label>
                  <input v-model="novaEstacao.nome" type="text" required />
                </div>
                <div class="form-group">
                  <label>Capacidade</label>
                  <input v-model.number="novaEstacao.capacidade" type="number" required />
                </div>
                <div class="form-group">
                  <label>Endereço</label>
                  <input v-model="novaEstacao.endereco" type="text" required />
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Latitude</label>
                    <input v-model.number="novaEstacao.latitude" type="number" step="0.0001" required />
                  </div>
                  <div class="form-group">
                    <label>Longitude</label>
                    <input v-model.number="novaEstacao.longitude" type="number" step="0.0001" required />
                  </div>
                </div>
                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showNovaEstacaoModal = false">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">Criar</button>
                </div>
              </form>
            </div>
          </div>

          <div v-if="showEditEstacaoModal" class="modal">
            <div class="modal-overlay" @click="showEditEstacaoModal = false"></div>
            <div class="modal-content">
              <h2>Editar Estação</h2>
              <form @submit.prevent="guardarEdicaoEstacao">
                <div class="form-group">
                  <label>Nome</label>
                  <input v-model="estacaoEditando.nome" type="text" required />
                </div>
                <div class="form-group">
                  <label>Capacidade</label>
                  <input v-model.number="estacaoEditando.capacidade" type="number" required />
                </div>
                <div class="form-group">
                  <label>Endereço</label>
                  <input v-model="estacaoEditando.endereco" type="text" required />
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label>Latitude</label>
                    <input v-model.number="estacaoEditando.latitude" type="number" step="0.0001" required />
                  </div>
                  <div class="form-group">
                    <label>Longitude</label>
                    <input v-model.number="estacaoEditando.longitude" type="number" step="0.0001" required />
                  </div>
                </div>
                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showEditEstacaoModal = false">Cancelar</button>
                  <button type="submit" class="btn btn-primary">Guardar</button>
                </div>
              </form>
            </div>
          </div>

          <div class="estacoes-grid">
            <div v-for="estacao in estacoes" :key="estacao._id" class="card estacao-card">
              <div class="estacao-header">
                <h3>{{ estacao.nome }}</h3>
                <button class="btn btn-sm btn-secondary" @click="editarEstacao(estacao)"><i class="fas fa-pen"></i> Editar</button>
              </div>

              <p class="estacao-endereco"><i class="fas fa-circle"></i> {{ estacao.endereco }}</p>

              <div class="estacao-stats">
                <div class="stat">
                  <span class="label">Disponíveis</span>
                  <span class="value success">{{ estacao.estadosContagem?.disponível || 0 }}</span>
                </div>
                <div class="stat">
                  <span class="label">Em Uso</span>
                  <span class="value">{{ estacao.estadosContagem?.em_uso || 0 }}</span>
                </div>
                <div class="stat">
                  <span class="label">Avariadas</span>
                  <span class="value danger">{{ estacao.estadosContagem?.avariado || 0 }}</span>
                </div>
              </div>

              <div class="capacity-bar">
                <div class="progress">
                  <div
                    class="progress-fill"
                    :style="{ width: (estacao.bicicletasAtivas / estacao.capacidade) * 100 + '%' }"
                  ></div>
                </div>
                <p class="capacity-text">
                  {{ estacao.bicicletasAtivas }} / {{ estacao.capacidade }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Bicicletas Section (Admin) -->
        <div v-else-if="activeNav === 'bicicletas'" class="section">
          <div class="section-header">
            <div>
              <h1>Gestão de Bicicletas</h1>
              <p class="subtitle">Registar e atualizar estado das bicicletas</p>
            </div>
            <button class="btn btn-primary" @click="showNovaBicicletaModal = true">
              + Adicionar Bicicleta
            </button>
          </div>

          <div v-if="showNovaBicicletaModal" class="modal">
            <div class="modal-overlay" @click="showNovaBicicletaModal = false"></div>
            <div class="modal-content">
              <h2>Nova Bicicleta</h2>
              <form @submit.prevent="criarBicicleta">
                <div class="form-group">
                  <label>Código</label>
                  <input v-model="novaBicicleta.codigo" type="text" required />
                </div>
                <div class="form-group">
                  <label>Modelo</label>
                  <select v-model="novaBicicleta.modelo" required>
                    <option>Mountain Pro</option>
                    <option>City Comfort</option>
                    <option>Urban Speed</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Estação</label>
                  <select v-model="novaBicicleta.id_estacao" required>
                    <option value="">Selecione uma estação</option>
                    <option v-for="est in estacoes" :key="est._id" :value="est._id">
                      {{ est.nome }}
                    </option>
                  </select>
                </div>
                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showNovaBicicletaModal = false">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">Criar</button>
                </div>
              </form>
            </div>
          </div>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total</div>
                <div class="stat-value">{{ bicicletas.length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-bicycle"></i></div>
            </div>
            <div class="card stat-card">
              <div>
                <div class="stat-label">Disponíveis</div>
                <div class="stat-value" style="color: var(--success)">
                  {{ bicicletas.filter(b => b.estado === 'disponível').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-check" style="color: var(--success)"></i></div>
            </div>
            <div class="card stat-card">
              <div>
                <div class="stat-label">Manutenção</div>
                <div class="stat-value" style="color: var(--warning)">
                  {{ bicicletas.filter(b => b.estado === 'manutenção').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-tools"></i></div>
            </div>
          </div>

          <div class="card">
            <h2>Lista de Bicicletas</h2>
            <div class="table-wrapper">
              <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Modelo</th>
                  <th>Estação</th>
                  <th>Estado</th>
                  <th>Última Manutenção</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="bike in bicicletas" :key="bike._id">
                  <td><strong>{{ bike.codigo }}</strong></td>
                  <td>{{ bike.modelo }}</td>
                  <td>{{ bike.id_estacao?.nome }}</td>
                  <td>
                    <span :class="`badge badge-${estadoBadge(bike.estado)}`">
                      {{ bike.estado }}
                    </span>
                  </td>
                  <td>{{ formatDate(bike.ultimaManutencao) }}</td>
                  <td>
                    <button
                      class="btn btn-sm btn-secondary"
                      @click="abrirEdicaoBicicleta(bike)"
                    >
                      <i class="fas fa-pen"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>

          <div v-if="showEditBicicletaModal" class="modal">
            <div class="modal-overlay" @click="showEditBicicletaModal = false"></div>
            <div class="modal-content">
              <h2>Editar Bicicleta</h2>
              <form @submit.prevent="atualizarEstadoBicicleta">
                <div class="form-group">
                  <label>Novo Estado</label>
                  <select v-model="bicicletaEditando.novoEstado" required>
                    <option value="disponível">Disponível</option>
                    <option value="em_uso">Em Uso</option>
                    <option value="manutenção">Manutenção</option>
                    <option value="avariado">Avariado</option>
                    <option value="reservado">Reservado</option>
                  </select>
                </div>
                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showEditBicicletaModal = false">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">Atualizar</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Utilizadores Section (Admin only) -->
        <div v-if="activeNav === 'utilizadores'" class="section">
          <div class="section-header">
            <div>
              <h1>Gestão de Utilizadores</h1>
              <p class="subtitle">Gerir contas de utilizadores e administradores</p>
            </div>
          </div>

          <div class="card">
            <h2>Lista de Utilizadores</h2>
            <div class="table-wrapper">
              <table class="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Tipo</th>
                  <th>Data de Registo</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="usr in utilizadores" :key="usr._id">
                  <td><strong>{{ usr.nome }}</strong></td>
                  <td>{{ usr.email }}</td>
                  <td>
                    <span :class="`badge badge-${usr.tipo === 'admin' ? 'primary' : 'info'}`">
                      {{ usr.tipo }}
                    </span>
                  </td>
                  <td>{{ formatDate(usr.createdAt) }}</td>
                  <td>
                    <span :class="`badge badge-${usr.ativo ? 'success' : 'danger'}`">
                      {{ usr.ativo ? 'Ativo' : 'Inativo' }}
                    </span>
                  </td>
                  <td>
                    <button
                      class="btn btn-sm"
                      :class="usr.ativo ? 'btn-danger' : 'btn-secondary'"
                      @click="toggleUtilizador(usr._id)"
                    >
                      {{ usr.ativo ? 'Desativar' : 'Ativar' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total</div>
                <div class="stat-value">{{ utilizadores.length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-th"></i></div>
            </div>
            <div class="card stat-card">
              <div>
                <div class="stat-label">Administradores</div>
                <div class="stat-value">{{ utilizadores.filter(u => u.tipo === 'admin').length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-star"></i></div>
            </div>
            <div class="card stat-card">
              <div>
                <div class="stat-label">Ativos</div>
                <div class="stat-value" style="color: var(--success)">
                  {{ utilizadores.filter(u => u.ativo).length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-check"></i></div>
            </div>
          </div>
        </div>

        <!-- Reservas Section (Admin) -->
        <div v-else-if="activeNav === 'reservas'" class="section">
          <h1>Gestão de Reservas</h1>
          <p class="subtitle">Visualize todas as reservas do sistema</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Reservas Ativas</div>
                <div class="stat-value">{{ alugueres.length }}</div>
              </div>
              <div class="stat-icon">◇</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Total de Viagens</div>
                <div class="stat-value">{{ historicoTotal.length }}</div>
              </div>
              <div class="stat-icon">⬢</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Bicicletas em Uso</div>
                <div class="stat-value">{{ bicicletas.filter(b => b.estado === 'em_uso').length }}</div>
              </div>
              <div class="stat-icon">▶</div>
            </div>
          </div>

          <div class="card">
            <h2>Aluguéis Ativos</h2>
            <div v-if="alugueres.length > 0" class="table-wrapper">
              <table class="table">
                <thead>
                  <tr>
                    <th>Utilizador</th>
                    <th>Bicicleta</th>
                    <th>Início</th>
                    <th>Fim Previsto</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="aluguel in alugueres" :key="aluguel._id">
                    <td>{{ aluguel.id_utilizador?.nome }}</td>
                    <td><strong>{{ aluguel.id_bicicleta?.codigo }}</strong></td>
                    <td>{{ formatDate(aluguel.dataHoraInicio) }}</td>
                    <td>{{ formatDate(aluguel.dataHoraFimPrevista) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="empty-state">
              <p>Nenhum aluguel ativo no momento</p>
            </div>
          </div>
        </div>

        <!-- Histórico Section (Admin) -->
        <div v-else-if="activeNav === 'historico'" class="section">
          <h1>Histórico e Relatórios</h1>
          <p class="subtitle">Estatísticas e análises do sistema</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total de Viagens</div>
                <div class="stat-value">{{ historicoTotal.length }}</div>
                <div class="stat-subtext">{{ utilizadores.filter(u => u.ativo).length }} utilizadores ativos</div>
              </div>
              <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Tempo Total</div>
                <div class="stat-value">{{ tempoTotalViagensAdmin }}</div>
                <div class="stat-subtext">Média: {{ mediaViagem }} min/viagem</div>
              </div>
              <div class="stat-icon"><i class="fas fa-clock"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Bicicletas Avariadas</div>
                <div class="stat-value" style="color: var(--danger)">
                  {{ bicicletas.filter(b => b.estado === 'avariado').length }}
                </div>
                <div class="stat-subtext">{{ bicicletas.length ? Math.round(bicicletas.filter(b => b.estado === 'avariado').length / bicicletas.length * 100) : 0 }}% do total</div>
              </div>
              <div class="stat-icon"><i class="fas fa-times"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Manutenção Preventiva</div>
                <div class="stat-value" style="color: var(--warning)">{{ bicicletas.filter(b => b.estado === 'manutenção').length }}</div>
                <div class="stat-subtext">Manutenção preventiva</div>
              </div>
              <div class="stat-icon"><i class="fas fa-tools"></i></div>
            </div>
          </div>

          <div class="card">
            <h2>Histórico Completo de Viagens</h2>
            <div class="table-wrapper">
              <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Utilizador</th>
                  <th>Bicicleta</th>
                  <th>Origem</th>
                  <th>Destino</th>
                  <th>Data/Hora</th>
                  <th>Duração</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="viagem in historicoTotal" :key="viagem._id">
                  <td>{{ viagem._id.slice(0, 8) }}...</td>
                  <td>{{ viagem.id_utilizador?.nome }}</td>
                  <td><strong>{{ viagem.id_bicicleta?.codigo }}</strong></td>
                  <td>{{ viagem.id_estacao_inicio?.nome }}</td>
                  <td>{{ viagem.id_estacao_fim?.nome }}</td>
                  <td>{{ formatDate(viagem.dataHoraInicio) }}</td>
                  <td>{{ viagem.duracao }} min</td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        </div>

        <!-- Perfil Section (Admin) -->
        <div v-else-if="activeNav === 'perfil'" class="section">
          <h1>O Meu Perfil</h1>
          <p class="subtitle">Informações da sua conta de administrador</p>

          <div class="dashboard-grid">
            <div class="card">
              <h2>Dados Pessoais</h2>
              <div class="perfil-info">
                <div class="perfil-field">
                  <label>Nome</label>
                  <p>{{ user.nome }}</p>
                </div>
                <div class="perfil-field">
                  <label>Email</label>
                  <p>{{ user.email }}</p>
                </div>
                <div class="perfil-field">
                  <label>Tipo de Conta</label>
                  <p><span class="badge badge-primary">{{ user.tipo }}</span></p>
                </div>
              </div>
            </div>

            <div class="card">
              <h2>Alterar Password</h2>
              <form @submit.prevent="alterarPassword">
                <div class="form-group">
                  <label>Password Atual</label>
                  <input v-model="passwordForm.atual" type="password" placeholder="••••••••" required />
                </div>
                <div class="form-group">
                  <label>Nova Password</label>
                  <input v-model="passwordForm.nova" type="password" placeholder="••••••••" minlength="6" required />
                </div>
                <div class="form-group">
                  <label>Confirmar Nova Password</label>
                  <input v-model="passwordForm.confirmar" type="password" placeholder="••••••••" required />
                </div>
                <button type="submit" class="btn btn-primary">Alterar Password</button>
              </form>
            </div>
          </div>

          <div class="card perfil-sessao">
            <h2>Sessão</h2>
            <p style="color: var(--muted); font-size: 0.875rem; margin-bottom: 1.5rem;">
              Terminar a sessão atual neste dispositivo.
            </p>
            <button class="btn btn-danger" @click="logout">Terminar Sessão</button>
          </div>
        </div>

        <!-- Manutenção Section (Admin) -->
        <div v-else-if="activeNav === 'manutencao'" class="section">
          <h1>Processos de Manutenção</h1>
          <p class="subtitle">Gerir reportes de avarias e manutenção</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Pendentes</div>
                <div class="stat-value" style="color: var(--warning)">
                  {{ reports.filter(r => r.estado === 'pendente').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-list"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Em Andamento</div>
                <div class="stat-value">{{ reports.filter(r => r.estado === 'em_andamento').length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-clock"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Resolvidos</div>
                <div class="stat-value" style="color: var(--success)">
                  {{ reports.filter(r => r.estado === 'resolvido').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-check"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Alta Prioridade</div>
                <div class="stat-value" style="color: var(--danger)">
                  {{ reports.filter(r => r.prioridade === 'alta').length }}
                </div>
              </div>
              <div class="stat-icon">⚠</div>
            </div>
          </div>

          <div class="reports-sections">
            <div v-for="estado in ['pendente', 'em_andamento', 'resolvido']" :key="estado" class="card">
              <h2 class="estado-title">{{ formatEstado(estado) }}</h2>
              <div v-if="reports.filter(r => r.estado === estado).length > 0" class="reports-list">
                <div
                  v-for="report in reports.filter(r => r.estado === estado)"
                  :key="report._id"
                  class="report-card"
                >
                  <div class="report-header">
                    <h3>{{ report.id_bicicleta?.codigo }}</h3>
                    <div class="report-badges">
                      <span :class="`badge badge-${prioridadeBadge(report.prioridade)}`">
                        {{ report.prioridade }}
                      </span>
                      <span :class="`badge badge-${reportBadge(report.estado)}`">
                        {{ report.estado }}
                      </span>
                    </div>
                  </div>

                  <div class="report-body">
                    <p class="descricao">{{ report.descricao }}</p>
                    <p class="meta">
                      Reportado por: <strong>{{ report.id_utilizador?.nome }}</strong>
                    </p>
                    <p class="meta">
                      Data: <strong>{{ formatDate(report.dataReport) }}</strong>
                    </p>
                  </div>

                  <div class="report-actions">
                    <button
                      v-if="estado === 'pendente'"
                      class="btn btn-sm btn-primary"
                      @click="iniciarManutencao(report._id)"
                    >
                      Iniciar
                    </button>
                    <button
                      v-else-if="estado === 'em_andamento'"
                      class="btn btn-sm btn-success"
                      @click="resolverManutencao(report._id)"
                    >
                      Resolver
                    </button>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <p>Nenhum report {{ estado }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import Map from './Map.vue'
import { getUser, fetchAPI, showToast, clearAuth } from '../api'

export default defineComponent({
  name: 'DashboardAdmin',
  components: { Sidebar, Map },
  data() {
    return {
      user: getUser() || {},
      activeNav: 'dashboard',
      estacoes: [],
      bicicletas: [],
      utilizadores: [],
      historicoTotal: [],
      alugueres: [],
      reports: [],
      showNovaEstacaoModal: false,
      showEditEstacaoModal: false,
      showNovaBicicletaModal: false,
      showEditBicicletaModal: false,
      estacaoEditando: { id: '', nome: '', capacidade: 0, endereco: '', latitude: 0, longitude: 0 },
      novaEstacao: {
        nome: '',
        capacidade: 0,
        endereco: '',
        latitude: 0,
        longitude: 0,
      },
      novaBicicleta: {
        codigo: '',
        modelo: '',
        id_estacao: '',
      },
      bicicletaEditando: {
        id: '',
        novoEstado: '',
      },
      passwordForm: {
        atual: '',
        nova: '',
        confirmar: '',
      },
    }
  },
  computed: {
    totalCapacidade() {
      return this.estacoes.reduce((sum, e) => sum + e.capacidade, 0)
    },
    totalDisponivel() {
      return this.estacoes.reduce((sum, e) => sum + (e.estadosContagem?.disponível || 0), 0)
    },
    totalEmUso() {
      return this.estacoes.reduce((sum, e) => sum + (e.estadosContagem?.em_uso || 0), 0)
    },
    tempoTotalViagensAdmin() {
      const minutos = this.historicoTotal.reduce((sum, v) => sum + v.duracao, 0)
      return (minutos / 60).toFixed(1)
    },
    mediaViagem() {
      if (this.historicoTotal.length === 0) return 0
      return Math.round(
        this.historicoTotal.reduce((sum, v) => sum + v.duracao, 0) / this.historicoTotal.length
      )
    },
    viagensHoje() {
      const today = new Date().toDateString()
      return this.historicoTotal.filter(v => new Date(v.dataHoraInicio).toDateString() === today).length
    },
    estacoesMaisUsadas() {
      const uso = {}
      this.historicoTotal.forEach(v => {
        const estacao = v.id_estacao_inicio?.nome || 'Desconhecida'
        uso[estacao] = (uso[estacao] || 0) + 1
      })

      return this.estacoes
        .map(e => ({
          ...e,
          uso: uso[e.nome] || 0,
        }))
        .sort((a, b) => b.uso - a.uso)
        .slice(0, 5)
    },
    maxUso() {
      return Math.max(...this.estacoesMaisUsadas.map(e => e.uso), 1)
    },
  },
  methods: {
    updateNav(value) {
      this.activeNav = value
    },
    async loadData() {
      // Carregar estações
      const estResult = await fetchAPI('/estacoes')
      if (estResult.success) {
        this.estacoes = estResult.data
      }

      // Carregar bicicletas
      const bikesResult = await fetchAPI('/bicicletas')
      if (bikesResult.success) {
        this.bicicletas = bikesResult.data
      }

      // Carregar utilizadores
      const usersResult = await fetchAPI('/users')
      if (usersResult.success) {
        this.utilizadores = usersResult.data
      }

      // Carregar histórico
      const histResult = await fetchAPI('/historico/all')
      if (histResult.success) {
        this.historicoTotal = histResult.data
      }

      // Carregar reports
      const reportsResult = await fetchAPI('/manutencao/all')
      if (reportsResult.success) {
        this.reports = reportsResult.data
      }

      // Carregar alugueres ativos
      const alugueisResult = await fetchAPI('/alugueres')
      if (alugueisResult.success) {
        this.alugueres = Array.isArray(alugueisResult.data) ? alugueisResult.data : [alugueisResult.data]
      }
    },
    async criarEstacao() {
      const result = await fetchAPI('/estacoes', 'POST', this.novaEstacao)
      if (result.success) {
        showToast('Estação criada com sucesso!', 'success')
        this.showNovaEstacaoModal = false
        this.novaEstacao = { nome: '', capacidade: 0, endereco: '', latitude: 0, longitude: 0 }
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    async criarBicicleta() {
      const result = await fetchAPI('/bicicletas', 'POST', {
        codigo: this.novaBicicleta.codigo,
        modelo: this.novaBicicleta.modelo,
        id_estacao: this.novaBicicleta.id_estacao,
      })

      if (result.success) {
        showToast('Bicicleta criada com sucesso!', 'success')
        this.showNovaBicicletaModal = false
        this.novaBicicleta = { codigo: '', modelo: '', id_estacao: '' }
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    abrirEdicaoBicicleta(bike) {
      this.bicicletaEditando = { id: bike._id, novoEstado: bike.estado }
      this.showEditBicicletaModal = true
    },
    async atualizarEstadoBicicleta() {
      const result = await fetchAPI(`/bicicletas/${this.bicicletaEditando.id}/estado`, 'PATCH', {
        estado: this.bicicletaEditando.novoEstado,
      })

      if (result.success) {
        showToast('Estado atualizado com sucesso!', 'success')
        this.showEditBicicletaModal = false
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    editarEstacao(estacao) {
      this.estacaoEditando = {
        id: estacao._id,
        nome: estacao.nome,
        capacidade: estacao.capacidade,
        endereco: estacao.endereco,
        latitude: estacao.latitude,
        longitude: estacao.longitude,
      }
      this.showEditEstacaoModal = true
    },
    async guardarEdicaoEstacao() {
      const result = await fetchAPI(`/estacoes/${this.estacaoEditando.id}`, 'PUT', {
        nome: this.estacaoEditando.nome,
        capacidade: this.estacaoEditando.capacidade,
        endereco: this.estacaoEditando.endereco,
        latitude: this.estacaoEditando.latitude,
        longitude: this.estacaoEditando.longitude,
      })
      if (result.success) {
        showToast('Estação atualizada com sucesso!', 'success')
        this.showEditEstacaoModal = false
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    async toggleUtilizador(id) {
      const result = await fetchAPI(`/users/${id}/toggle`, 'PATCH')
      if (result.success) {
        showToast('Utilizador atualizado com sucesso!', 'success')
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    async iniciarManutencao(id) {
      const result = await fetchAPI(`/manutencao/${id}/estado`, 'PATCH', {
        estado: 'em_andamento',
      })

      if (result.success) {
        showToast('Manutenção iniciada!', 'success')
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    async resolverManutencao(id) {
      const result = await fetchAPI(`/manutencao/${id}/estado`, 'PATCH', {
        estado: 'resolvido',
      })

      if (result.success) {
        showToast('Manutenção resolvida!', 'success')
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    formatDate(date) {
      return new Date(date).toLocaleDateString('pt-PT', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    },
    formatEstado(estado) {
      const map = { pendente: 'Pendentes', em_andamento: 'Em Andamento', resolvido: 'Resolvidos' }
      return map[estado]
    },
    estadoBadge(estado) {
      const map = {
        disponível: 'success',
        em_uso: 'primary',
        manutenção: 'warning',
        avariado: 'danger',
        reservado: 'info',
      }
      return map[estado] || 'primary'
    },
    reportBadge(estado) {
      const map = {
        pendente: 'warning',
        em_andamento: 'info',
        resolvido: 'success',
      }
      return map[estado] || 'primary'
    },
    async alterarPassword() {
      if (this.passwordForm.nova !== this.passwordForm.confirmar) {
        showToast('As passwords não coincidem', 'danger')
        return
      }
      const result = await fetchAPI(`/users/${this.user.id}/password`, 'PUT', {
        passwordAtual: this.passwordForm.atual,
        novaPassword: this.passwordForm.nova,
      })
      if (result.success) {
        showToast('Password alterada com sucesso!', 'success')
        this.passwordForm = { atual: '', nova: '', confirmar: '' }
      } else {
        showToast(result.error || 'Erro ao alterar password', 'danger')
      }
    },
    logout() {
      clearAuth()
      showToast('Sessão terminada com sucesso', 'success')
      window.location.reload()
    },
    prioridadeBadge(prioridade) {
      const map = {
        alta: 'danger',
        média: 'warning',
        baixa: 'info',
      }
      return map[prioridade] || 'primary'
    },
  },
  mounted() {
    this.loadData()
    setInterval(() => this.loadData(), 30000)
  },
})
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  margin-left: 240px;
  padding: 2rem;
  overflow-y: auto;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
}

.section {
  animation: slideUp 0.3s ease;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
}

.section-header h1 {
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--muted);
  font-size: 0.875rem;
  margin-bottom: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

.stats-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border);
}

.stat-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.stat-row span {
  color: var(--muted);
}

.stat-row strong {
  font-family: 'Space Grotesk', sans-serif;
  color: var(--text);
}

.estacoes-uso {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.uso-item {
  display: flex;
  flex-direction: column;
}

.uso-bar {
  display: flex;
  flex-direction: column;
}

.uso-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.nome {
  font-weight: 600;
}

.count {
  color: var(--primary);
  font-weight: 700;
}

.estacoes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.estacao-card {
  display: flex;
  flex-direction: column;
}

.estacao-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.estacao-header h3 {
  margin: 0;
}

.estacao-endereco {
  color: var(--muted);
  font-size: 0.75rem;
  margin-bottom: 1rem;
}

.estacao-stats {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.stat {
  flex: 1;
  text-align: center;
}

.stat .label {
  display: block;
  font-size: 0.7rem;
  color: var(--muted);
  text-transform: uppercase;
  margin-bottom: 0.25rem;
}

.stat .value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  font-family: 'Space Grotesk', sans-serif;
}

.stat .value.success {
  color: var(--success);
}

.stat .value.danger {
  color: var(--danger);
}

.capacity-bar {
  margin-top: auto;
}

.progress {
  margin-bottom: 0.5rem;
}

.capacity-text {
  font-size: 0.75rem;
  color: var(--muted);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.table-header h2 {
  margin: 0;
}

.filters select {
  padding: 0.5rem 1rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
}

.reports-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.estado-title {
  text-transform: capitalize;
  margin-bottom: 1.5rem;
}

.reports-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.report-card {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1rem;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.report-header h3 {
  margin: 0;
  font-size: 1rem;
}

.report-badges {
  display: flex;
  gap: 0.5rem;
}

.report-body {
  margin-bottom: 1rem;
}

.descricao {
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
}

.meta {
  font-size: 0.75rem;
  color: var(--muted);
  margin: 0.25rem 0;
}

.report-actions {
  display: flex;
  gap: 0.5rem;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--muted);
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
}

.modal-content {
  position: relative;
  z-index: 10;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 2rem;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.3s ease;
}

.modal-content h2 {
  margin-top: 0;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.perfil-info {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.perfil-field label {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 0.25rem;
  letter-spacing: 0.05em;
}

.perfil-field p {
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.perfil-sessao {
  margin-top: 1.5rem;
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: 1rem;
    margin-bottom: 80px;
  }

  .section-header {
    flex-direction: column;
    gap: 1rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .estacoes-grid {
    grid-template-columns: 1fr;
  }

  .reports-sections {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .modal-content {
    width: 90%;
    max-width: none;
  }
}
</style>




