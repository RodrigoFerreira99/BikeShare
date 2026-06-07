<template>
  <div class="app-layout">
    <Sidebar v-model="activeNav" />

    <div class="main-content">
      <div class="container">
        <!-- Dashboard Section -->
        <div v-if="activeNav === 'dashboard'" class="section">
          <h1>Bem-vindo, {{ user.nome }}!</h1>
          <p class="subtitle">Seu painel de controle</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Reservas Ativas</div>
                <div class="stat-value">{{ stats.reservasAtivas }}</div>
                <div class="stat-subtext">{{ stats.totalReservas }} no total</div>
              </div>
              <div class="stat-icon">◇</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Viagens Realizadas</div>
                <div class="stat-value">{{ stats.viagensRealizadas }}</div>
                <div class="stat-subtext">Desde o cadastro</div>
              </div>
              <div class="stat-icon">⬢</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Tempo Total</div>
                <div class="stat-value">{{ stats.tempoTotal }}</div>
                <div class="stat-subtext">Média {{ stats.mediaViagem }} min/viagem</div>
              </div>
              <div class="stat-icon"><i class="fas fa-clock"></i></div>
            </div>
          </div>

          <div class="dashboard-grid">
            <div class="card">
              <h2>Minhas Reservas Ativas</h2>
              <div v-if="reservasAtivas.length > 0" class="reservas-list">
                <div v-for="reserva in reservasAtivas" :key="reserva._id" class="reserva-item">
                  <div class="reserva-header">
                    <span class="reserva-bike">⬢ {{ reserva.id_bicicleta?.codigo }}</span>
                    <span class="badge badge-success">Ativa</span>
                  </div>
                  <div class="reserva-info">
                    <p><i class="fas fa-star"></i> Até {{ formatDate(reserva.dataHoraFimPrevista) }}</p>
                  </div>
                </div>
              </div>
              <div v-else class="empty-state">
                <p>Nenhuma reserva ativa no momento</p>
              </div>
            </div>

            <div class="card">
              <h2>Histórico Recente</h2>
              <div v-if="historicoRecente.length > 0" class="historico-list">
                <div v-for="viagem in historicoRecente.slice(0, 3)" :key="viagem._id" class="historico-item">
                  <div class="historico-route">
                    {{ viagem.id_estacao_inicio?.nome }} → {{ viagem.id_estacao_fim?.nome }}
                  </div>
                  <div class="historico-meta">
                    <span>⬢ {{ viagem.id_bicicleta?.codigo }}</span>
                    <span><i class="fas fa-clock"></i> {{ viagem.duracao }} min</span>
                  </div>
                  <div class="historico-date">{{ formatDate(viagem.dataHoraInicio) }}</div>
                </div>
              </div>
              <div v-else class="empty-state">
                <p>Nenhum histórico disponível</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Estações Section -->
        <div v-else-if="activeNav === 'estacoes'" class="section">
          <h1>Gestão de Pontos de Recolha</h1>
          <p class="subtitle">Consulte a disponibilidade em cada estação</p>

          <div class="estacoes-grid">
            <div v-for="estacao in estacoes" :key="estacao._id" class="card estacao-card">
              <div class="estacao-header">
                <h3>{{ estacao.nome }}</h3>
                <p class="estacao-endereco"><i class="fas fa-circle"></i> {{ estacao.endereco }}</p>
              </div>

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
                  ({{ Math.round((estacao.bicicletasAtivas / estacao.capacidade) * 100) }}%)
                </p>
              </div>
            </div>
          </div>

          <div class="card summary-card">
            <h2>Resumo das Estações</h2>
            <div class="summary-grid">
              <div class="summary-item">
                <div class="summary-value">{{ estacoes.length }}</div>
                <div class="summary-label">Total de Estações</div>
              </div>
              <div class="summary-item">
                <div class="summary-value">{{ totalCapacidade }}</div>
                <div class="summary-label">Capacidade Total</div>
              </div>
              <div class="summary-item">
                <div class="summary-value" style="color: var(--success)">{{ totalDisponivel }}</div>
                <div class="summary-label">Bicicletas Disponíveis</div>
              </div>
              <div class="summary-item">
                <div class="summary-value" style="color: var(--danger)">{{ totalEmUso }}</div>
                <div class="summary-label">Bicicletas em Uso</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mapa Section -->
        <div v-else-if="activeNav === 'mapa'" class="section">
          <Map />
        </div>

        <!-- Bicicletas Section -->
        <div v-else-if="activeNav === 'bicicletas'" class="section">
          <h1>Gestão de Bicicletas</h1>
          <p class="subtitle">Registar e atualizar estado das bicicletas</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total</div>
                <div class="stat-value">{{ bicicletas.length }}</div>
              </div>
              <div class="stat-icon">⬢</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Disponíveis</div>
                <div class="stat-value" style="color: var(--success)">
                  {{ bicicletas.filter(b => b.estado === 'disponível').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-check"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Em Uso</div>
                <div class="stat-value">{{ bicicletas.filter(b => b.estado === 'em_uso').length }}</div>
              </div>
              <div class="stat-icon">▶</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Avariadas</div>
                <div class="stat-value" style="color: var(--danger)">
                  {{ bicicletas.filter(b => b.estado === 'avariado').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-times"></i></div>
            </div>
          </div>

          <div class="card">
            <div class="table-header">
              <h2>Lista de Bicicletas</h2>
              <div class="filters">
                <select v-model="filtroEstado">
                  <option value="">Todos os estados</option>
                  <option value="disponível">Disponível</option>
                  <option value="em_uso">Em Uso</option>
                  <option value="manutenção">Manutenção</option>
                  <option value="avariado">Avariado</option>
                  <option value="reservado">Reservado</option>
                </select>
              </div>
            </div>

            <div class="table-wrapper">
              <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Modelo</th>
                  <th>Estação</th>
                  <th>Estado</th>
                  <th>Última Manutenção</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="bike in bicicletasFiltradas" :key="bike._id">
                  <td><strong>{{ bike.codigo }}</strong></td>
                  <td>{{ bike.modelo }}</td>
                  <td>{{ bike.id_estacao?.nome }}</td>
                  <td>
                    <span :class="`badge badge-${estadoBadge(bike.estado)}`">
                      {{ bike.estado }}
                    </span>
                  </td>
                  <td>{{ formatDate(bike.ultimaManutencao) }}</td>
                </tr>
              </tbody>
            </table>
            </div>
          </div>
        </div>

        <!-- Reservas Section -->
        <div v-else-if="activeNav === 'reservas'" class="section">
          <h1>Minhas Reservas</h1>
          <p class="subtitle">Gerencie suas reservas de bicicletas</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Ativas</div>
                <div class="stat-value">{{ reservasAtivas.length }}</div>
              </div>
              <div class="stat-icon">◇</div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Concluídas</div>
                <div class="stat-value">{{ estadisticas.concluidas }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-check"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Canceladas</div>
                <div class="stat-value">{{ estadisticas.canceladas }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-times"></i></div>
            </div>
          </div>

          <button class="btn btn-primary" @click="showNovaReservaModal = true">
            + Nova Reserva
          </button>

          <div v-if="showNovaReservaModal" class="modal">
            <div class="modal-overlay" @click="showNovaReservaModal = false"></div>
            <div class="modal-content">
              <h2>Nova Reserva</h2>
              <form @submit.prevent="criarReserva">
                <div class="form-group">
                  <label>Bicicleta</label>
                  <select v-model="novaReserva.id_bicicleta" required>
                    <option value="">Selecione uma bicicleta</option>
                    <option v-for="bike in bicicletasDisponiveis" :key="bike._id" :value="bike._id">
                      {{ bike.codigo }} - {{ bike.modelo }} ({{ bike.id_estacao?.nome }})
                    </option>
                  </select>
                </div>

                <div class="form-group">
                  <label>Até quando</label>
                  <input v-model="novaReserva.dataHoraFimPrevista" type="datetime-local" required />
                </div>

                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showNovaReservaModal = false">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">Reservar</button>
                </div>
              </form>
            </div>
          </div>

          <div class="card">
            <h2>Reservas Ativas</h2>
            <div v-if="reservasAtivas.length > 0">
              <div v-for="reserva in reservasAtivas" :key="reserva._id" class="card reserva-card">
                <div class="reserva-content">
                  <h3>{{ reserva.id_bicicleta?.codigo }}</h3>
                  <p>Modelo: {{ reserva.id_bicicleta?.modelo }}</p>
                  <p>Estação: {{ reserva.id_bicicleta?.id_estacao?.nome }}</p>
                  <p>Até: {{ formatDate(reserva.dataHoraFimPrevista) }}</p>
                </div>
                <button class="btn btn-danger" @click="cancelarReserva(reserva._id)">
                  Cancelar Reserva
                </button>
              </div>
            </div>
            <div v-else class="empty-state">
              <p>Nenhuma reserva ativa</p>
            </div>
          </div>
        </div>

        <!-- Histórico Section -->
        <div v-else-if="activeNav === 'historico'" class="section">
          <h1>Histórico de Viagens</h1>
          <p class="subtitle">Histórico completo de suas viagens</p>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Total de Viagens</div>
                <div class="stat-value">{{ historicoRecente.length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-th"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Tempo Total</div>
                <div class="stat-value">{{ tempoTotalViagens }}</div>
                <div class="stat-subtext">horas</div>
              </div>
              <div class="stat-icon"><i class="fas fa-clock"></i></div>
            </div>

            <div class="card stat-card">
              <div>
                <div class="stat-label">Bicicleta Favorita</div>
                <div class="stat-value">{{ bicicletaFavorita }}</div>
              </div>
              <div class="stat-icon">★</div>
            </div>
          </div>

          <div class="card">
            <h2>Últimas Viagens</h2>
            <div class="table-wrapper">
              <table class="table">
              <thead>
                <tr>
                  <th>Bicicleta</th>
                  <th>Origem</th>
                  <th>Destino</th>
                  <th>Data</th>
                  <th>Duração</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="viagem in historicoRecente" :key="viagem._id">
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

        <!-- Manutenção Section -->
        <div v-else-if="activeNav === 'manutencao'" class="section">
          <h1>Reportar Problemas</h1>
          <p class="subtitle">Reportar problemas técnicos com bicicletas</p>

          <button class="btn btn-primary" @click="showNovoReportModal = true">
            + Reportar Problema
          </button>

          <div v-if="showNovoReportModal" class="modal">
            <div class="modal-overlay" @click="showNovoReportModal = false"></div>
            <div class="modal-content">
              <h2>Reportar Problema</h2>
              <form @submit.prevent="criarReport">
                <div class="form-group">
                  <label>Bicicleta</label>
                  <select v-model="novoReport.id_bicicleta" required>
                    <option value="">Selecione uma bicicleta</option>
                    <option v-for="bike in bicicletas" :key="bike._id" :value="bike._id">
                      {{ bike.codigo }} - {{ bike.modelo }}
                    </option>
                  </select>
                </div>

                <div class="form-group">
                  <label>Descrição do Problema</label>
                  <textarea
                    v-model="novoReport.descricao"
                    placeholder="Descreva o problema..."
                    required
                  ></textarea>
                </div>

                <div class="form-group">
                  <label>Prioridade</label>
                  <select v-model="novoReport.prioridade">
                    <option value="baixa">Baixa</option>
                    <option value="média">Média</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>

                <div class="modal-actions">
                  <button type="button" class="btn btn-secondary" @click="showNovoReportModal = false">
                    Cancelar
                  </button>
                  <button type="submit" class="btn btn-primary">Reportar</button>
                </div>
              </form>
            </div>
          </div>

          <div class="stats-grid">
            <div class="card stat-card">
              <div>
                <div class="stat-label">Meus Reports</div>
                <div class="stat-value">{{ reports.length }}</div>
              </div>
              <div class="stat-icon"><i class="fas fa-tools"></i></div>
            </div>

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
                <div class="stat-label">Resolvidos</div>
                <div class="stat-value" style="color: var(--success)">
                  {{ reports.filter(r => r.estado === 'resolvido').length }}
                </div>
              </div>
              <div class="stat-icon"><i class="fas fa-check"></i></div>
            </div>
          </div>

          <div class="card">
            <h2>Meus Reports</h2>
            <div v-if="reports.length > 0">
              <div v-for="report in reports" :key="report._id" class="report-card">
                <div class="report-header">
                  <h3>{{ report.id_bicicleta?.codigo }}</h3>
                  <span :class="`badge badge-${reportBadge(report.estado)}`">{{ report.estado }}</span>
                </div>
                <p>{{ report.descricao }}</p>
                <p class="report-meta">Prioridade: <strong>{{ report.prioridade }}</strong></p>
                <p class="report-date">{{ formatDate(report.dataReport) }}</p>
              </div>
            </div>
            <div v-else class="empty-state">
              <p>Nenhum report criado</p>
            </div>
          </div>
        </div>

        <!-- Perfil Section -->
        <div v-else-if="activeNav === 'perfil'" class="section">
          <h1>O Meu Perfil</h1>
          <p class="subtitle">Informações da sua conta</p>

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
            <button class="btn btn-danger" @click="logout">
              <i class="fas fa-sign-out-alt"></i> Terminar Sessão
            </button>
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
  name: 'DashboardUser',
  components: { Sidebar, Map },
  data() {
    return {
      user: getUser() || {},
      activeNav: 'dashboard',
      estacoes: [],
      bicicletas: [],
      reservasAtivas: [],
      historicoRecente: [],
      reports: [],
      filtroEstado: '',
      showNovaReservaModal: false,
      showNovoReportModal: false,
      novaReserva: {
        id_bicicleta: '',
        dataHoraFimPrevista: '',
      },
      novoReport: {
        id_bicicleta: '',
        descricao: '',
        prioridade: 'média',
      },
      stats: {
        reservasAtivas: 0,
        totalReservas: 0,
        viagensRealizadas: 0,
        tempoTotal: 0,
        mediaViagem: 0,
      },
      estadisticas: {
        concluidas: 0,
        canceladas: 0,
      },
      passwordForm: {
        atual: '',
        nova: '',
        confirmar: '',
      },
    }
  },
  computed: {
    bicicletasFiltradas() {
      if (!this.filtroEstado) return this.bicicletas
      return this.bicicletas.filter(b => b.estado === this.filtroEstado)
    },
    bicicletasDisponiveis() {
      return this.bicicletas.filter(b => b.estado === 'disponível')
    },
    totalCapacidade() {
      return this.estacoes.reduce((sum, e) => sum + e.capacidade, 0)
    },
    totalDisponivel() {
      return this.estacoes.reduce((sum, e) => sum + (e.estadosContagem?.disponível || 0), 0)
    },
    totalEmUso() {
      return this.estacoes.reduce((sum, e) => sum + (e.estadosContagem?.em_uso || 0), 0)
    },
    tempoTotalViagens() {
      const minutos = this.historicoRecente.reduce((sum, v) => sum + v.duracao, 0)
      return (minutos / 60).toFixed(1)
    },
    bicicletaFavorita() {
      if (this.historicoRecente.length === 0) return '-'
      const counts = {}
      this.historicoRecente.forEach(v => {
        counts[v.id_bicicleta?.codigo] = (counts[v.id_bicicleta?.codigo] || 0) + 1
      })
      return Object.keys(counts).reduce((a, b) => (counts[a] > counts[b] ? a : b))
    },
  },
  methods: {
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

      // Carregar reservas ativas
      const reservResult = await fetchAPI('/alugueres/meu')
      if (reservResult.success && reservResult.data) {
        this.reservasAtivas = [reservResult.data]
      }

      // Carregar histórico
      const histResult = await fetchAPI('/historico')
      if (histResult.success) {
        this.historicoRecente = histResult.data
      }

      // Carregar reports
      const reportsResult = await fetchAPI('/manutencao')
      if (reportsResult.success) {
        this.reports = reportsResult.data
      }

      this.updateStats()
    },
    updateStats() {
      this.stats.reservasAtivas = this.reservasAtivas.length
      this.stats.totalReservas = this.reservasAtivas.length + this.historicoRecente.length
      this.stats.viagensRealizadas = this.historicoRecente.length
      this.stats.tempoTotal = Math.round(
        this.historicoRecente.reduce((sum, v) => sum + v.duracao, 0) / 60
      )
      this.stats.mediaViagem =
        this.historicoRecente.length > 0
          ? Math.round(
              this.historicoRecente.reduce((sum, v) => sum + v.duracao, 0) /
                this.historicoRecente.length
            )
          : 0
    },
    async criarReserva() {
      const result = await fetchAPI('/alugueres/reservar', 'POST', {
        id_bicicleta: this.novaReserva.id_bicicleta,
        dataHoraFimPrevista: this.novaReserva.dataHoraFimPrevista,
      })

      if (result.success) {
        showToast('Reserva criada com sucesso!', 'success')
        this.showNovaReservaModal = false
        this.loadData()
      } else {
        showToast(result.error, 'danger')
      }
    },
    async cancelarReserva(id) {
      if (confirm('Tem a certeza que deseja cancelar?')) {
        const result = await fetchAPI(`/alugueres/cancelar/${id}`, 'DELETE')
        if (result.success) {
          showToast('Reserva cancelada', 'success')
          this.loadData()
        } else {
          showToast(result.error, 'danger')
        }
      }
    },
    async criarReport() {
      const result = await fetchAPI('/manutencao', 'POST', {
        id_bicicleta: this.novoReport.id_bicicleta,
        descricao: this.novoReport.descricao,
        prioridade: this.novoReport.prioridade,
      })

      if (result.success) {
        showToast('Report criado com sucesso!', 'success')
        this.showNovoReportModal = false
        this.novoReport = { id_bicicleta: '', descricao: '', prioridade: 'média' }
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
  },
  mounted() {
    this.loadData()
    setInterval(() => this.loadData(), 30000) // Atualizar a cada 30s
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

.subtitle {
  color: var(--muted);
  font-size: 0.875rem;
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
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

.estacao-header h3 {
  margin-bottom: 0.25rem;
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

.summary-card {
  margin-top: 2rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem;
}

.summary-item {
  text-align: center;
}

.summary-value {
  font-size: 2rem;
  font-weight: 700;
  font-family: 'Space Grotesk', sans-serif;
  color: var(--primary);
}

.summary-label {
  font-size: 0.75rem;
  color: var(--muted);
  text-transform: uppercase;
  margin-top: 0.5rem;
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

.reservas-list,
.historico-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.reserva-item,
.historico-item {
  padding: 1rem;
  background: var(--surface-2);
  border-radius: 10px;
  border: 1px solid var(--border);
}

.reserva-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.reserva-bike {
  font-weight: 600;
}

.reserva-info {
  font-size: 0.875rem;
  color: var(--muted);
}

.reserva-info p {
  margin: 0.25rem 0;
}

.historico-route {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.historico-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: var(--muted);
  margin-bottom: 0.5rem;
}

.historico-date {
  font-size: 0.75rem;
  color: var(--muted);
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: var(--muted);
}

.reserva-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  margin-bottom: 1rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.reserva-content {
  flex: 1;
}

.reserva-content h3 {
  margin-bottom: 0.5rem;
}

.reserva-content p {
  font-size: 0.875rem;
  color: var(--muted);
  margin: 0.25rem 0;
}

.report-card {
  padding: 1rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 1rem;
}

.report-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.report-header h3 {
  margin: 0;
  font-size: 1rem;
}

.report-meta {
  font-size: 0.875rem;
  margin: 0.5rem 0;
}

.report-date {
  font-size: 0.75rem;
  color: var(--muted);
  margin: 0;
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

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
    padding: 1rem;
    margin-bottom: 80px;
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

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .reserva-card {
    flex-direction: column;
    align-items: flex-start;
  }

  .reserva-card .btn {
    width: 100%;
    margin-top: 1rem;
  }

  .modal-content {
    width: 90%;
    max-width: none;
  }
}
</style>




