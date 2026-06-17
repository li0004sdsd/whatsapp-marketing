<template>
  <div class="dashboard">
    <div class="page-header">
      <h1>Dashboard</h1>
      <p>WhatsApp Marketing Overview</p>
    </div>
    <div class="stats-grid">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.bg }">{{ stat.icon }}</div>
        <div class="stat-info">
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-label">{{ stat.label }}</div>
        </div>
      </div>
    </div>
    <div class="charts-row">
      <div class="chart-card">
        <h3>Message Delivery Overview</h3>
        <v-chart class="chart" :option="deliveryChartOption" autoresize />
      </div>
      <div class="chart-card">
        <h3>Campaign Performance</h3>
        <v-chart class="chart" :option="performanceChartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart, BarChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import api from '../api'

use([CanvasRenderer, PieChart, BarChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent])

const summary = ref({ totalSent: 0, totalDelivered: 0, totalRead: 0, totalReplied: 0, totalClicked: 0 })
const campaigns = ref([])
const templates = ref([])
const groups = ref([])

const stats = computed(() => [
  { icon: '📤', label: 'Messages Sent', value: summary.value.totalSent.toLocaleString(), bg: '#e8f5e9' },
  { icon: '✅', label: 'Delivered', value: summary.value.totalDelivered.toLocaleString(), bg: '#e3f2fd' },
  { icon: '👁️', label: 'Read', value: summary.value.totalRead.toLocaleString(), bg: '#fce4ec' },
  { icon: '💬', label: 'Replied', value: summary.value.totalReplied.toLocaleString(), bg: '#fff8e1' },
  { icon: '🖱️', label: 'Clicked', value: summary.value.totalClicked.toLocaleString(), bg: '#f3e5f5' },
  { icon: '📢', label: 'Campaigns', value: (campaigns.value as any[]).length, bg: '#e0f7fa' },
])

const deliveryChartOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{
    type: 'pie',
    radius: ['40%', '70%'],
    data: [
      { name: 'Sent', value: summary.value.totalSent },
      { name: 'Delivered', value: summary.value.totalDelivered },
      { name: 'Read', value: summary.value.totalRead },
      { name: 'Replied', value: summary.value.totalReplied },
    ],
    color: ['#25d366', '#128c7e', '#34b7f1', '#075e54'],
  }],
}))

const performanceChartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['Sent', 'Delivered', 'Read', 'Replied', 'Clicked'] },
  yAxis: { type: 'value' },
  series: [{
    type: 'bar',
    data: [
      summary.value.totalSent,
      summary.value.totalDelivered,
      summary.value.totalRead,
      summary.value.totalReplied,
      summary.value.totalClicked,
    ],
    color: '#25d366',
  }],
  grid: { left: 40, right: 20, bottom: 30, top: 20 },
}))

onMounted(async () => {
  try {
    const [s, c, t, g] = await Promise.all([
      api.get('/analytics/summary'),
      api.get('/campaigns'),
      api.get('/templates'),
      api.get('/contacts/groups'),
    ])
    summary.value = s as any
    campaigns.value = c as any
    templates.value = t as any
    groups.value = g as any
  } catch {}
})
</script>

<style scoped>
.dashboard { max-width: 1200px; }
.page-header { margin-bottom: 28px; }
.page-header h1 { font-size: 28px; font-weight: 700; color: #075e54; }
.page-header p { color: #6b7280; font-size: 14px; margin-top: 4px; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 28px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.stat-value { font-size: 22px; font-weight: 700; color: #1a1a2e; }
.stat-label { font-size: 12px; color: #6b7280; margin-top: 2px; }

.charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}

.chart-card h3 { font-size: 16px; font-weight: 600; color: #374151; margin-bottom: 16px; }
.chart { height: 280px; }
</style>
