<template>
  <div class="campaigns-page">
    <div class="page-header">
      <div>
        <h1>Campaigns</h1>
        <p>Manage and launch broadcast campaigns</p>
      </div>
      <button class="btn-primary" @click="openCreate">+ New Campaign</button>
    </div>

    <div class="campaigns-table-wrapper">
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Template</th>
            <th>Group</th>
            <th>Contacts</th>
            <th>Scheduled</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in campaigns" :key="c.id">
            <td class="fw-600">{{ c.name }}</td>
            <td>{{ getTemplateName(c.templateId) }}</td>
            <td>{{ getGroupName(c.groupId) }}</td>
            <td>{{ c.totalContacts }}</td>
            <td>{{ c.scheduledAt ? new Date(c.scheduledAt).toLocaleString() : '-' }}</td>
            <td><span :class="['badge', c.status]">{{ c.status }}</span></td>
            <td class="actions-cell">
              <button v-if="c.status === 'draft'" class="btn-launch" @click="handleLaunch(c.id)" :disabled="launching === c.id">
                {{ launching === c.id ? '...' : '🚀 Launch' }}
              </button>
              <button v-if="c.status === 'draft'" class="btn-xs" @click="openEdit(c)">✏️</button>
              <button class="btn-xs danger" @click="handleDelete(c.id)">🗑️</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="campaigns.length === 0" class="empty">No campaigns yet. Create your first one!</div>
    </div>

    <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
      <div class="modal">
        <h2>{{ editingId ? 'Edit Campaign' : 'New Campaign' }}</h2>
        <form @submit.prevent="handleSave" class="modal-form">
          <div class="field">
            <label>Campaign Name *</label>
            <input v-model="form.name" required placeholder="e.g., Summer Sale Blast" />
          </div>
          <div class="field">
            <label>Template *</label>
            <select v-model="form.templateId" required>
              <option value="">Select a template</option>
              <option v-for="t in templates" :key="t.id" :value="t.id">{{ t.name }}</option>
            </select>
          </div>
          <div class="field">
            <label>Contact Group *</label>
            <select v-model="form.groupId" required>
              <option value="">Select a group</option>
              <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.name }} ({{ g.contactCount }})</option>
            </select>
          </div>
          <div class="field">
            <label>Schedule (optional)</label>
            <input v-model="form.scheduledAt" type="datetime-local" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import api from '../api'

const campaigns = ref<any[]>([])
const templates = ref<any[]>([])
const groups = ref<any[]>([])
const showModal = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const launching = ref<number | null>(null)
const form = reactive({ name: '', templateId: '' as any, groupId: '' as any, scheduledAt: '' })

function getTemplateName(id: number) {
  return templates.value.find((t: any) => t.id === id)?.name || id
}

function getGroupName(id: number) {
  return groups.value.find((g: any) => g.id === id)?.name || id
}

async function load() {
  const [c, t, g] = await Promise.all([
    api.get('/campaigns'),
    api.get('/templates'),
    api.get('/contacts/groups'),
  ])
  campaigns.value = c as any
  templates.value = t as any
  groups.value = g as any
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', templateId: '', groupId: '', scheduledAt: '' })
  showModal.value = true
}

function openEdit(c: any) {
  editingId.value = c.id
  Object.assign(form, {
    name: c.name,
    templateId: c.templateId,
    groupId: c.groupId,
    scheduledAt: c.scheduledAt ? new Date(c.scheduledAt).toISOString().slice(0, 16) : '',
  })
  showModal.value = true
}

async function handleSave() {
  saving.value = true
  const payload: any = {
    name: form.name,
    templateId: Number(form.templateId),
    groupId: Number(form.groupId),
  }
  if (form.scheduledAt) payload.scheduledAt = new Date(form.scheduledAt).toISOString()
  try {
    if (editingId.value) {
      await api.put(`/campaigns/${editingId.value}`, payload)
    } else {
      await api.post('/campaigns', payload)
    }
    showModal.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function handleLaunch(id: number) {
  if (!confirm('Launch this campaign now?')) return
  launching.value = id
  try {
    await api.post(`/campaigns/${id}/launch`, {})
    await load()
  } finally {
    launching.value = null
  }
}

async function handleDelete(id: number) {
  if (!confirm('Delete this campaign?')) return
  await api.delete(`/campaigns/${id}`)
  await load()
}

onMounted(load)
</script>

<style scoped>
.campaigns-page { max-width: 1200px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
.page-header h1 { font-size: 28px; font-weight: 700; color: #075e54; }
.page-header p { color: #6b7280; font-size: 14px; margin-top: 4px; }

.campaigns-table-wrapper { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }

.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; padding: 10px 12px; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; border-bottom: 1.5px solid #f3f4f6; }
.table td { padding: 14px 12px; font-size: 14px; border-bottom: 1px solid #f9fafb; }
.table tr:hover td { background: #f9fafb; }
.fw-600 { font-weight: 600; }

.badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.badge.draft { background: #f3f4f6; color: #374151; }
.badge.running { background: #dbeafe; color: #1d4ed8; }
.badge.completed { background: #dcfce7; color: #15803d; }
.badge.scheduled { background: #fef3c7; color: #92400e; }
.badge.failed { background: #fee2e2; color: #dc2626; }

.actions-cell { display: flex; gap: 6px; align-items: center; }
.btn-launch { padding: 6px 12px; background: #25d366; color: white; border-radius: 6px; font-size: 13px; font-weight: 600; }
.btn-launch:hover { background: #128c7e; }
.btn-launch:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-primary { padding: 10px 20px; background: #25d366; color: white; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-primary:hover { background: #128c7e; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-secondary { padding: 10px 20px; background: #f3f4f6; color: #374151; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-secondary:hover { background: #e5e7eb; }
.btn-xs { padding: 5px 10px; background: #f3f4f6; border-radius: 4px; font-size: 12px; }
.btn-xs:hover { background: #e5e7eb; }
.btn-xs.danger:hover { background: #fee2e2; color: #dc2626; }

.empty { text-align: center; color: #9ca3af; padding: 48px; font-size: 15px; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: white; border-radius: 16px; padding: 32px; width: 100%; max-width: 480px; }
.modal h2 { font-size: 20px; font-weight: 700; color: #075e54; margin-bottom: 24px; }
.modal-form { display: flex; flex-direction: column; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 13px; font-weight: 600; color: #374151; }
.field input, .field select { padding: 10px 14px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: 14px; background: white; }
.field input:focus, .field select:focus { border-color: #25d366; }
.modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
</style>
