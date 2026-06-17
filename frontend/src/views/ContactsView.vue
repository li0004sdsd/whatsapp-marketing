<template>
  <div class="contacts-page">
    <div class="page-header">
      <div>
        <h1>Contacts</h1>
        <p>Manage contact groups and members</p>
      </div>
      <button class="btn-primary" @click="openCreateGroup">+ New Group</button>
    </div>

    <div class="contacts-layout">
      <div class="groups-panel">
        <h3>Groups</h3>
        <div
          v-for="g in groups"
          :key="g.id"
          :class="['group-item', { active: selectedGroup?.id === g.id }]"
          @click="selectGroup(g)"
        >
          <div class="group-name">{{ g.name }}</div>
          <div class="group-count">{{ g.contactCount }} contacts</div>
          <div class="group-actions">
            <button @click.stop="openEditGroup(g)" class="btn-xs">✏️</button>
            <button @click.stop="handleDeleteGroup(g.id)" class="btn-xs danger">🗑️</button>
          </div>
        </div>
      </div>

      <div class="contacts-panel" v-if="selectedGroup">
        <div class="panel-header">
          <h3>{{ selectedGroup.name }}</h3>
          <button class="btn-primary" @click="openCreateContact">+ Add Contact</button>
        </div>
        <table class="contacts-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Tags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in contacts" :key="c.id">
              <td>{{ c.name }}</td>
              <td>{{ c.phone }}</td>
              <td>{{ c.email || '-' }}</td>
              <td>
                <span class="tag" v-for="tag in parseTags(c.tags)" :key="tag">{{ tag }}</span>
              </td>
              <td>
                <button @click="openEditContact(c)" class="btn-xs">✏️</button>
                <button @click="handleDeleteContact(c.id)" class="btn-xs danger">🗑️</button>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="contacts.length === 0" class="empty">No contacts in this group yet.</div>
      </div>
      <div class="contacts-panel empty-panel" v-else>
        <p>Select a group to view contacts</p>
      </div>
    </div>

    <div class="modal-overlay" v-if="showGroupModal" @click.self="showGroupModal = false">
      <div class="modal">
        <h2>{{ editingGroupId ? 'Edit Group' : 'New Group' }}</h2>
        <form @submit.prevent="handleSaveGroup" class="modal-form">
          <div class="field">
            <label>Group Name *</label>
            <input v-model="groupForm.name" required placeholder="e.g., VIP Customers" />
          </div>
          <div class="field">
            <label>Description</label>
            <input v-model="groupForm.description" placeholder="Optional description" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showGroupModal = false">Cancel</button>
            <button type="submit" class="btn-primary">Save</button>
          </div>
        </form>
      </div>
    </div>

    <div class="modal-overlay" v-if="showContactModal" @click.self="showContactModal = false">
      <div class="modal">
        <h2>{{ editingContactId ? 'Edit Contact' : 'Add Contact' }}</h2>
        <form @submit.prevent="handleSaveContact" class="modal-form">
          <div class="field">
            <label>Name *</label>
            <input v-model="contactForm.name" required placeholder="Full name" />
          </div>
          <div class="field">
            <label>Phone *</label>
            <input v-model="contactForm.phone" required placeholder="+1234567890" />
          </div>
          <div class="field">
            <label>Email</label>
            <input v-model="contactForm.email" type="email" placeholder="email@example.com" />
          </div>
          <div class="field">
            <label>Tags (comma-separated)</label>
            <input v-model="tagsStr" placeholder="vip, customer, new" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" @click="showContactModal = false">Cancel</button>
            <button type="submit" class="btn-primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import api from '../api'

const groups = ref<any[]>([])
const contacts = ref<any[]>([])
const selectedGroup = ref<any>(null)
const showGroupModal = ref(false)
const showContactModal = ref(false)
const editingGroupId = ref<number | null>(null)
const editingContactId = ref<number | null>(null)
const groupForm = reactive({ name: '', description: '' })
const contactForm = reactive({ name: '', phone: '', email: '' })
const tagsStr = ref('')

function parseTags(tags: string) {
  if (!tags) return []
  try { return JSON.parse(tags) } catch { return [] }
}

async function loadGroups() {
  groups.value = await api.get('/contacts/groups') as any
}

async function selectGroup(g: any) {
  selectedGroup.value = g
  contacts.value = await api.get(`/contacts/groups/${g.id}/contacts`) as any
}

function openCreateGroup() {
  editingGroupId.value = null
  Object.assign(groupForm, { name: '', description: '' })
  showGroupModal.value = true
}

function openEditGroup(g: any) {
  editingGroupId.value = g.id
  Object.assign(groupForm, { name: g.name, description: g.description || '' })
  showGroupModal.value = true
}

async function handleSaveGroup() {
  if (editingGroupId.value) {
    await api.put(`/contacts/groups/${editingGroupId.value}`, groupForm)
  } else {
    await api.post('/contacts/groups', groupForm)
  }
  showGroupModal.value = false
  await loadGroups()
}

async function handleDeleteGroup(id: number) {
  if (!confirm('Delete this group and all its contacts?')) return
  await api.delete(`/contacts/groups/${id}`)
  if (selectedGroup.value?.id === id) selectedGroup.value = null
  await loadGroups()
}

function openCreateContact() {
  editingContactId.value = null
  Object.assign(contactForm, { name: '', phone: '', email: '' })
  tagsStr.value = ''
  showContactModal.value = true
}

function openEditContact(c: any) {
  editingContactId.value = c.id
  Object.assign(contactForm, { name: c.name, phone: c.phone, email: c.email || '' })
  tagsStr.value = parseTags(c.tags).join(', ')
  showContactModal.value = true
}

async function handleSaveContact() {
  const tags = tagsStr.value ? tagsStr.value.split(',').map((s: string) => s.trim()).filter(Boolean) : []
  const payload = { ...contactForm, tags }
  if (editingContactId.value) {
    await api.put(`/contacts/groups/${selectedGroup.value.id}/contacts/${editingContactId.value}`, payload)
  } else {
    await api.post(`/contacts/groups/${selectedGroup.value.id}/contacts`, payload)
  }
  showContactModal.value = false
  await selectGroup(selectedGroup.value)
  await loadGroups()
}

async function handleDeleteContact(id: number) {
  if (!confirm('Delete this contact?')) return
  await api.delete(`/contacts/groups/${selectedGroup.value.id}/contacts/${id}`)
  await selectGroup(selectedGroup.value)
  await loadGroups()
}

onMounted(loadGroups)
</script>

<style scoped>
.contacts-page { max-width: 1200px; }
.page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
.page-header h1 { font-size: 28px; font-weight: 700; color: #075e54; }
.page-header p { color: #6b7280; font-size: 14px; margin-top: 4px; }

.contacts-layout { display: grid; grid-template-columns: 280px 1fr; gap: 20px; }

.groups-panel { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.groups-panel h3 { font-size: 16px; font-weight: 600; color: #374151; margin-bottom: 16px; }

.group-item { padding: 12px; border-radius: 8px; cursor: pointer; transition: background 0.15s; border: 1.5px solid transparent; position: relative; margin-bottom: 6px; }
.group-item:hover { background: #f3f4f6; }
.group-item.active { background: #dcfce7; border-color: #25d366; }
.group-name { font-weight: 500; font-size: 14px; }
.group-count { font-size: 12px; color: #6b7280; margin-top: 2px; }
.group-actions { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); display: none; gap: 4px; }
.group-item:hover .group-actions { display: flex; }

.contacts-panel { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.empty-panel { display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 15px; }
.panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.panel-header h3 { font-size: 18px; font-weight: 600; color: #075e54; }

.contacts-table { width: 100%; border-collapse: collapse; }
.contacts-table th { text-align: left; padding: 10px 12px; font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; border-bottom: 1.5px solid #f3f4f6; }
.contacts-table td { padding: 12px; font-size: 14px; border-bottom: 1px solid #f9fafb; }
.contacts-table tr:hover td { background: #f9fafb; }

.tag { display: inline-block; padding: 2px 8px; background: #dbeafe; color: #1d4ed8; border-radius: 12px; font-size: 11px; margin-right: 4px; }
.empty { text-align: center; color: #9ca3af; padding: 32px; font-size: 14px; }

.btn-primary { padding: 10px 20px; background: #25d366; color: white; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-primary:hover { background: #128c7e; }
.btn-secondary { padding: 10px 20px; background: #f3f4f6; color: #374151; border-radius: 8px; font-weight: 600; font-size: 14px; }
.btn-secondary:hover { background: #e5e7eb; }

.btn-xs { padding: 4px 8px; background: #f3f4f6; border-radius: 4px; font-size: 12px; margin-left: 4px; }
.btn-xs:hover { background: #e5e7eb; }
.btn-xs.danger:hover { background: #fee2e2; color: #dc2626; }

.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: white; border-radius: 16px; padding: 32px; width: 100%; max-width: 480px; }
.modal h2 { font-size: 20px; font-weight: 700; color: #075e54; margin-bottom: 24px; }
.modal-form { display: flex; flex-direction: column; gap: 16px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field label { font-size: 13px; font-weight: 600; color: #374151; }
.field input { padding: 10px 14px; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: 14px; }
.field input:focus { border-color: #25d366; }
.modal-actions { display: flex; gap: 12px; justify-content: flex-end; margin-top: 8px; }
</style>
