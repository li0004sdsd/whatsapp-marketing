<template>
  <div class="analytics-page">
    <div class="page-header">
      <div>
        <h1>Analytics</h1>
        <p>Campaign performance metrics</p>
      </div>
    </div>

    <div class="summary-cards">
      <div class="summary-card" v-for="m in metrics" :key="m.label">
        <div class="metric-value" :style="{ color: m.color }">{{ m.value }}</div>
        <div class="metric-label">{{ m.label }}</div>
        <div class="metric-rate">{{ m.rate }}</div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card wide">
        <h3>Campaign Comparison</h3>
        <v-chart class="chart-lg" :option="campaignBarOption" autoresize />
      </div>
      <div class="chart-card">
        <h3>Delivery Funnel</h3>
        <v-chart class="chart-md" :option="funnelOption" autoresize />
      </div>
      <div class="chart-card">
        <h3>Engagement Rate</h3>
        <v-chart class="chart-md" :option="gaugeOption" autoresize />
      </div>
    </div>

    <div class="analytics-table-wrapper">
      <h3>Per-Campaign Analytics</h3>
      <table class="table">
        <thead>
          <tr>
            <th>Campaign ID</th>
            <th>Sent</th>
            <th>Delivered</th>
            <th>Read</th>
            <th>Replied</th>
            <th>Clicked</th>
            <th>Delivery Rate</th>
            <th>Read Rate</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in analytics" :key="a.campaignId">
            <td class="fw-600">#{{ a.campaignId }}</td>
            <td>{{ a.sent }}</td>
            <td>{{ a.delivered }}</td>
            <td>{{ a.read }}</td>
            <td>{{ a.replied }}</td>
            <td>{{ a.clicked }}</td>
            <td>
              <span class="rate-badge">{{ a.sent ? Math.round(a.delivered / a.sent * 100) : 0 }}%</span>
            </td>
            <td>
              <span class="rate-badge green">{{ a.delivered ? Math.round(a.read / a.delivered * 100) : 0 }}%</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="analytics.length === 0" class="empty">No analytics data yet. Launch a campaign first.</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, FunnelChart, GaugeChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent, GridComponent } from 'echarts/components'
import api from '../api'

use([CanvasRenderer, BarChart, FunnelChart, GaugeChart, TitleComponent, TooltipComponent, LegendComponent, GridComponent])

const analytics = ref<any[]>([])
const summary = ref({ totalSent: 0, totalDelivered: 0, totalRead: 0, totalReplied: 0, totalClicked: 0 })

const metrics = computed(() => {
  const s = summary.value
  return [
    { label: 'Total Sent', value: s.totalSent.toLocaleString(), rate: '100%', color: '#075e54' },
    { label: 'Delivered', value: s.totalDelivered.toLocaleString(), rate: s.totalSent ? Math.round(s.totalDelivered / s.totalSent * 100) + '%' : '0%', color: '#25d366' },
    { label: 'Read', value: s.totalRead.toLocaleString(), rate: s.totalDelivered ? Math.round(s.totalRead / s.totalDelivered * 100) + '%' : '0%', color: '#34b7f1' },
    { label: 'Replied', value: s.totalReplied.toLocaleString(), rate: s.totalRead ? Math.round(s.totalReplied / s.totalRead * 100) + '%' : '0%', color: '#f59e0b' },
    { label: 'Clicked', value: s.totalClicked.toLocaleString(), rate: s.totalRead ? Math.round(s.totalClicked / s.totalRead * 100) + '%' : '0%', color: '#8b5cf6' },
  ]
})

const campaignBarOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { bottom: 0 },
  xAxis: { type: 'category', data: analytics.value.map(a => `Campaign #${a.campaignId}`) },
  yAxis: { type: 'value' },
  series: [
    { name: 'Sent', type: 'bar', data: analytics.value.map(a => a.sent), color: '#075e54' },
    { name: 'Delivered', type: 'bar', data: analytics.value.map(a => a.delivered), color: '#25d366' },
    { name: 'Read', type: 'bar', data: analytics.value.map(a => a.read), color: '#34b7f1' },
    { name: 'Replied', type: 'bar', data: analytics.value.map(a => a.replied), color: '#f59e0b' },
  ],
  grid: { left: 40, right: 20, bottom: 60, top: 20 },
}))

const funnelOption = computed(() => {
  const s = summary.value
  return {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'funnel',
      left: '10%',
      width: '80%',
      data: [
        { name: 'Sent', value: s.totalSent },
        { name: 'Delivered', value: s.totalDelivered },
        { name: 'Read', value: s.totalRead },
        { name: 'Replied', value: s.totalReplied },
      ],
      color: ['#075e54', '#25d366', '#34b7f1', '#f59e0b'],
    }],
  }
})

const gaugeOption = computed(() => {
  const s = summary.value
  const rate = s.totalDelivered ? Math.round(s.totalRead / s.totalDelivered * 100) : 0
  return {
    series: [{
      type: 'gauge',
      detail: { formatter: '{value}%', fontSize: 24, color: '#075e54' },
      data: [{ value: rate, name: 'Read Rate' }],
      axisLine: { lineStyle: { color: [[rate / 100, '#25d366'], [1, '#f3f4f6']], width: 20 } },
      pointer: { itemStyle: { color: '#075e54' } },
    }],
  }
})

onMounted(async () => {
  const [a, s] = await Promise.all([
    api.get('/analytics'),
    api.get('/analytics/summary'),
  ])
  analytics.value = a as any
  summary.value = s as any
})
</script>

<style scoped>
.analytics-page { max-width: 1200px; }
.page-header { margin-bottom: 28px; }
.page-header h1 { font-size: 28px; font-weight: 700; color: #075e54; }
.page-header p { color: #6b7280; font-size: 14px; margin-top: 4px; }

.summary-cards { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 28px; }

.summary-card { background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.metric-value { font-size: 28px; font-weight: 700; }
.metric-label { font-size: 13px; color: #6b7280; margin-top: 4px; }
.metric-rate { font-size: 12px; color: #9ca3af; margin-top: 4px; }

.charts-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 28px; }
.chart-card { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.chart-card.wide { grid-column: span 3; }
.chart-card h3 { font-size: 15px; font-weight: 600; color: #374151; margin-bottom: 16px; }
.chart-lg { height: 280px; }
.chart-md { height: 240px; }

.analytics-table-wrapper { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.analytics-table-wrapper h3 { font-size: 16px; font-weight: 600; color: #374151; margin-bottom: 16px; }

.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; padding: 10px 12px; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; border-bottom: 1.5px solid #f3f4f6; }
.table td { padding: 12px; font-size: 14px; border-bottom: 1px solid #f9fafb; }
.fw-600 { font-weight: 600; }

.rate-badge { padding: 3px 10px; background: #dbeafe; color: #1d4ed8; border-radius: 12px; font-size: 12px; font-weight: 600; }
.rate-badge.green { background: #dcfce7; color: #15803d; }
.empty { text-align: center; color: #9ca3af; padding: 32px; font-size: 14px; }
</style>
