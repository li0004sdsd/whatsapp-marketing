<template>
  <div class="templates-page">
    <div class="page-header">
      <div>
        <h1>Message Templates</h1>
        <p>Manage your WhatsApp message templates</p>
      </div>
      <button class="btn-primary" @click="openCreate">+ New Template</button>
    </div>

    <div class="templates-grid">
      <div class="template-card" v-for="t in templates" :key="t.id">
        <div class="card-header">
          <span class="card-name">{{ t.name }}</span>
          <span :class="['badge', t.status]">{{ t.status }}</span>
        </div>
        <div class="card-body-preview" v-if="t.header">
          <strong>Header:</strong> {{ t.header }}
        </div>
        <div class="card-body-preview">{{ t.body }}</div>
        <div class="card-footer-preview" v-if="t.footer">{{ t.footer }}</div>
        <div class="card-actions">
          <button class="btn-icon" @click="openEdit(t)">✏️ Edit</button>
          <button class="btn-icon danger" @click="handleDelete(t.id)">🗑️ Delete</button>
        </div>
      </div>
    </div>

    <div class="modal-overlay" v-if="showModal" @click.self="showModal = false">
      <div class="modal">
        <h2>{{ editingId ? 'Edit Template' : 'New Template' }}</h2>
        <form @submit.prevent="handleSave" class="modal-form">
          <div class="field">
            <label>Template Name *</label>
            <input v-model="form.name" required placeholder="e.g., Welcome Message" />
          </div>
          <div class="field">
            <label>Header</label>
            <input v-model="form.header" placeholder="Header text (optional)" />
          </div>
          <div class="field">
            <label>Body *</label>
            <textarea v-model="form.body" required rows="4" placeholder="Message body. Use {{1}}, {{2}} for variables"></textarea>
          </div>
          <div class="field">
            <label>Footer</label>
            <input v-model="form.footer" placeholder="Footer text (optional)" />
          </div>
          <div class="field">
            <label>Variables (comma-separated)</label>
            <input v-model="variablesStr" placeholder="name, phone, company" />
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

const templates = ref<any[]>([])
const showModal = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)
const variablesStr = ref('')
const form = reactive({ name: '', header: '', body: '', footer: '', status: 'active' })

async function load() {
  templates.value = await api.get('/templates') as any
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', header: '', body: '', footer: '', status: 'active' })
  variablesStr.value = ''
  showModal.value = true
}

function openEdit(t: any) {
  editingId.value = t.id
  Object.assign(form, { name: t.name, header: t.header || '', body: t.body, footer: t.footer || '', status: t.status })
  variablesStr.value = t.variables ? JSON.parse(t.variables).join(', ') : ''
  showModal.value = true
}

async function handleSave() {
  saving.value = true
  const variables = variablesStr.value ? variablesStr.value.split(',').map((s: string) => s.trim()).filter(Boolean) : []
  const payload = { ...form, variables }
  try {
    if (editingId.value) {
      await api.put(`/templates/${editingId.value}`, payload)
    } else {
      await api.post('/templates', payload)
    }
    showModal.value = false
    await load()
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  if (!confirm('Delete this template?')) return
  await api.delete(`/templates/${id}`)
  await load()
}

onMounted(load)
</script>

<style scoped>
.templates-page { max-width: 1200px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
.page-header h1 { font-size: 28px; font-weight: 700; color: #075e54; }
.page-header p { color: #6b7280; font-size: 14px; margin-top: 4px; }

.templates-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; }

.template-card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }

.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.card-name { font-weight: 600; font-size: 15px; }
.badge { padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 500; }
.badge.active { background: #dcfce7; color: #15803d; }
.badge.inactive { background: #fee2e2; color: #dc2626; }

.card-body-preview { font-size: 13px; color: #374151; margin-bottom: 8px; line-height: 1.5; }
.card-footer-preview { font-size: 12px; color: #9ca3af; margin-bottom: 12px; }

.card-actions { display: flex; gap: 8px; border-top: 1px solid #f3f4f6; padding-top: 12px; margin-top: 8px; }
.btn-icon { padding: 6px 12px; border-radius: 6px; background: #f3f4f6; font-size: 13px; }
.btn-icon:hover { background: #e5e7eb; }
.btn-icon.danger:hover { background: #fee2e2; color: #dc2626; }

.btn-primary { padding: 10px 20px; background: #25d366; color: white; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-primary:hover { background: #128c7e; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-secondary { padding: 10px 20px; background: #f3f4f6; color: #374151; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-secondary:hover { background: #e5e7eb; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: white; border-radius: 16px; padding: 32px; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; }
.modal h2 { font-size: 20px; font-weight: 700; color: #075e54; margin-bottom: 24px; }
.modal-form { display: flex; flex-direction: column; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 13px; font-weight: 600; color: #374151; }
.field input, .field textarea { padding: 10px 14px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: 14px; resize: vertical; }
.field input:focus, .field textarea:focus { border-color: #25d366; }
.modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
</style>
