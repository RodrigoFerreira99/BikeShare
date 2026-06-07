<template>
  <div class="map-container">
    <div class="map-header">
      <h1>Mapa das Estações</h1>
      <p>Localize as estações de bicicletas no mapa</p>
    </div>

    <div class="map-wrapper">
      <div id="map" class="map"></div>
    </div>

    <div class="map-legend">
      <div class="legend-item">
        <i class="fas fa-map-marker-alt" style="color: #6366f1;"></i>
        <span>Estação de Bicicletas</span>
      </div>
      <div class="legend-item">
        <i class="fas fa-bicycle" style="color: #10b981;"></i>
        <span>Bicicletas Disponíveis</span>
      </div>
    </div>

    <div class="stations-list">
      <h2>Estações</h2>
      <div class="stations-grid">
        <div v-for="station in stations" :key="station._id" class="station-card" @click="focusStation(station)">
          <h3>{{ station.nome }}</h3>
          <p class="address"><i class="fas fa-location-dot"></i> {{ station.endereco }}</p>
          <div class="stats">
            <div class="stat">
              <span class="label">Capacidade:</span>
              <span class="value">{{ station.capacidade }}</span>
            </div>
            <div class="stat">
              <span class="label">Disponíveis:</span>
              <span class="value available">{{ getBikesCount(station._id) }}</span>
            </div>
          </div>
          <button class="btn btn-sm btn-primary" @click.stop="viewDetails(station)">Ver Detalhes</button>
        </div>
      </div>
    </div>

    <!-- Modal Detalhes -->
    <div v-if="selectedStation" class="modal">
      <div class="modal-overlay" @click="selectedStation = null"></div>
      <div class="modal-content">
        <button class="modal-close" @click="selectedStation = null">✕</button>
        <h2>{{ selectedStation.nome }}</h2>
        <p class="modal-address"><i class="fas fa-map-marker-alt"></i> {{ selectedStation.endereco }}</p>

        <div class="modal-stats">
          <div class="stat-box">
            <div class="stat-label">Capacidade Total</div>
            <div class="stat-number">{{ selectedStation.capacidade }}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Disponíveis</div>
            <div class="stat-number" style="color: #10b981;">{{ getBikesCount(selectedStation._id) }}</div>
          </div>
          <div class="stat-box">
            <div class="stat-label">Coordenadas</div>
            <div class="stat-text">{{ selectedStation.latitude.toFixed(4) }}, {{ selectedStation.longitude.toFixed(4) }}</div>
          </div>
        </div>

        <button class="btn btn-primary" @click="focusStation(selectedStation); selectedStation = null">
          <i class="fas fa-map"></i> Focar no Mapa
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import L from 'leaflet';
import { fetchAPI } from '../api';

export default {
  name: 'Map',
  data() {
    return {
      map: null,
      stations: [],
      bicicletas: [],
      markers: [],
      selectedStation: null,
    };
  },
  async mounted() {
    await Promise.all([this.loadStations(), this.loadBicicletas()]);
    this.$nextTick(() => {
      this.initMap();
    });
  },
  methods: {
    async loadStations() {
      const response = await fetchAPI('/estacoes');
      if (response.success) this.stations = response.data || [];
    },
    async loadBicicletas() {
      const response = await fetchAPI('/bicicletas');
      if (response.success) this.bicicletas = response.data || [];
    },
    getBikesCount(stationId) {
      return this.bicicletas.filter(
        (bike) => bike.id_estacao?._id === stationId && bike.estado === 'disponível'
      ).length;
    },
    initMap() {
      try {
        // Verificar se o elemento existe
        const mapEl = document.getElementById('map');
        if (!mapEl) {
          console.error('Map element not found');
          return;
        }

        // Criar mapa centrado no Porto
        this.map = L.map('map').setView([41.157944, -8.629105], 14);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(this.map);

        // Add markers para cada estação
        this.stations.forEach((station) => {
          const bikesAvailable = this.getBikesCount(station._id);
          const color = bikesAvailable > 0 ? '#10b981' : '#ef4444';

          const icon = L.divIcon({
            html: `
              <div style="
                background: ${color};
                border: 3px solid white;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                cursor: pointer;
              ">
                <i class="fas fa-bicycle" style="color: white;"></i>
              </div>
            `,
            className: 'custom-marker',
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            popupAnchor: [0, -20],
          });

          const marker = L.marker([station.latitude, station.longitude], { icon }).addTo(this.map);

          marker.bindPopup(`
            <div class="map-popup">
              <h4>${station.nome}</h4>
              <p><strong>${station.endereco}</strong></p>
              <div style="margin: 8px 0; font-size: 13px;">
                <p>📍 Capacidade: <strong>${station.capacidade}</strong></p>
                <p>🚴 Disponíveis: <strong style="color: ${bikesAvailable > 0 ? '#10b981' : '#ef4444'};">${bikesAvailable}</strong></p>
              </div>
            </div>
          `);

          this.markers.push(marker);
        });

        // Auto-fit all markers
        if (this.markers.length > 0) {
          const group = L.featureGroup(this.markers);
          this.map.fitBounds(group.getBounds().pad(0.1));
        }
      } catch (error) {
        console.error('Erro ao inicializar mapa:', error);
      }
    },
    focusStation(station) {
      const marker = this.markers[this.stations.indexOf(station)];
      if (marker) {
        this.map.setView(marker.getLatLng(), 16);
        marker.openPopup();
      }
    },
    viewDetails(station) {
      this.selectedStation = station;
    },
  },
};
</script>

<style scoped>
.map-container {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.map-header {
  margin-bottom: 2rem;
}

.map-header h1 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 0.5rem;
}

.map-header p {
  color: #94a3b8;
  font-size: 0.95rem;
}

.map-wrapper {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 15px;
  padding: 1rem;
  margin-bottom: 2rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
}

.map {
  height: 500px;
  border-radius: 12px;
  z-index: 1;
}

/* Force Leaflet tiles to be visible */
#map .leaflet-tile {
  opacity: 1 !important;
}

#map .leaflet-tile-loaded {
  opacity: 1 !important;
}

.map-legend {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.5);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 10px;
  backdrop-filter: blur(10px);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #cbd5e1;
  font-size: 0.9rem;
}

.legend-item i {
  font-size: 1.25rem;
}

.stations-list {
  margin-top: 3rem;
}

.stations-list h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 1.5rem;
}

.stations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.station-card {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.15) 100%);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.station-card:hover {
  transform: translateY(-5px);
  border-color: var(--primary);
  box-shadow: 0 12px 24px rgba(99, 102, 241, 0.2);
}

.station-card h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #e2e8f0;
  margin-bottom: 0.5rem;
}

.station-card .address {
  color: #94a3b8;
  font-size: 0.85rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stats {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: #cbd5e1;
}

.stat .label {
  color: #94a3b8;
}

.stat .value {
  font-weight: 600;
  color: #06b6d4;
}

.stat .value.available {
  color: #10b981;
}

.station-card .btn {
  width: 100%;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  cursor: pointer;
}

.modal-content {
  position: relative;
  background: linear-gradient(135deg, #0f1729 0%, #1a2847 100%);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 16px;
  padding: 2rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
}

.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.3s;
}

.modal-close:hover {
  color: #e2e8f0;
}

.modal-content h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #e2e8f0;
  margin-bottom: 0.5rem;
}

.modal-address {
  color: #94a3b8;
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.modal-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-box {
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 10px;
  padding: 1rem;
  text-align: center;
}

.stat-label {
  color: #94a3b8;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.5rem;
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary);
}

.stat-text {
  color: #cbd5e1;
  font-size: 0.9rem;
  font-family: 'Courier New', monospace;
}

.modal-content .btn {
  width: 100%;
  margin-top: 1rem;
}

@media (max-width: 768px) {
  .map-container {
    padding: 1rem;
  }

  .map-header h1 {
    font-size: 1.5rem;
  }

  .map {
    height: 350px;
  }

  .map-legend {
    flex-direction: column;
    gap: 1rem;
  }

  .stations-grid {
    grid-template-columns: 1fr;
  }
}
</style>
