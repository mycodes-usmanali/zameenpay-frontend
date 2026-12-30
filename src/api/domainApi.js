import apiClient from './client';

export const societiesApi = {
  getPlans: () => apiClient.get('/societies/plans/', { skipAuth: true }).then((r) => r.data),
  onboardWithPlan: (payload) =>
    apiClient.post('/societies/subscription/onboard/', payload, { skipAuth: true }).then((r) => r.data),
  createSubscriptionCheckout: (plan_code) =>
    apiClient.post('/societies/subscription/checkout/', { plan_code }).then((r) => r.data),
  verifySubscriptionPayment: (payload) =>
    apiClient.post('/societies/subscription/verify/', payload).then((r) => r.data),
  listSubscriptionOrders: () =>
    apiClient.get('/societies/subscription/orders/').then((r) => r.data),
  listPublic: () => apiClient.get('/societies/public/', { skipAuth: true }).then((r) => r.data),
  joinAsBuyer: (society_slug) =>
    apiClient.post('/societies/join-buyer/', { society_slug }).then((r) => r.data),
  listMine: () => apiClient.get('/societies/').then((r) => r.data),
  create: (payload) => apiClient.post('/societies/', payload).then((r) => r.data),
  getCurrent: () => apiClient.get('/societies/current/').then((r) => r.data),
  updateCurrent: (payload, isMultipart = false) =>
    apiClient
      .patch('/societies/current/', payload, {
        headers: isMultipart ? { 'Content-Type': 'multipart/form-data' } : undefined,
      })
      .then((r) => r.data),
  setDefault: (societyId) => apiClient.patch(`/societies/${societyId}/set-default/`).then((r) => r.data),
  toggleActive: (societyId) =>
    apiClient.patch(`/societies/${societyId}/toggle-active/`).then((r) => r.data),
  listPhases: () => apiClient.get('/societies/phases/').then((r) => r.data),
  createPhase: (payload) => apiClient.post('/societies/phases/', payload).then((r) => r.data),
  deletePhase: (id) => apiClient.delete(`/societies/phases/${id}/`),
  listMembers: (role) =>
    apiClient.get('/societies/members/', { params: role ? { role } : {} }).then((r) => r.data),
  createMember: (payload) => apiClient.post('/societies/members/', payload).then((r) => r.data),
  updateMember: (id, payload) =>
    apiClient.patch(`/societies/members/${id}/`, payload).then((r) => r.data),
  listInvitations: () => apiClient.get('/societies/invitations/').then((r) => r.data),
  createInvitation: (payload) =>
    apiClient.post('/societies/invitations/', payload).then((r) => r.data),
  revokeInvitation: (id) =>
    apiClient.post(`/societies/invitations/${id}/revoke/`).then((r) => r.data),
  listAuditLogs: (params) => apiClient.get('/societies/audit-logs/', { params }).then((r) => r.data),
};

export const inventoryApi = {
  listProjects: (params) => apiClient.get('/inventory/projects/', { params }).then((r) => r.data),
  createProject: (payload) => apiClient.post('/inventory/projects/', payload).then((r) => r.data),
  updateProject: (id, payload) =>
    apiClient.patch(`/inventory/projects/${id}/`, payload).then((r) => r.data),
  listBlocks: (params) => apiClient.get('/inventory/blocks/', { params }).then((r) => r.data),
  createBlock: (payload) => apiClient.post('/inventory/blocks/', payload).then((r) => r.data),
  listCategories: () => apiClient.get('/inventory/categories/').then((r) => r.data),
  createCategory: (payload) => apiClient.post('/inventory/categories/', payload).then((r) => r.data),
  listPlots: (params) => apiClient.get('/inventory/plots/', { params }).then((r) => r.data),
  createPlot: (payload) => apiClient.post('/inventory/plots/', payload).then((r) => r.data),
  updatePlot: (id, payload) =>
    apiClient.patch(`/inventory/plots/${id}/`, payload).then((r) => r.data),
  getPlotTransfers: (id) => apiClient.get(`/inventory/plots/${id}/transfers/`).then((r) => r.data),
};

export const buyersApi = {
  list: (params) => apiClient.get('/buyers/', { params }).then((r) => r.data),
  create: (payload) => apiClient.post('/buyers/', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/buyers/${id}/`, payload).then((r) => r.data),
  getMe: () => apiClient.get('/buyers/me/').then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/buyers/me/', payload).then((r) => r.data),
  linkPortal: (id, payload) =>
    apiClient.post(`/buyers/${id}/link-portal/`, payload).then((r) => r.data),
};

export const installmentsApi = {
  listPlans: () => apiClient.get('/installments/plans/').then((r) => r.data),
  createPlan: (payload) => apiClient.post('/installments/plans/', payload).then((r) => r.data),
  listAssignments: (params) =>
    apiClient.get('/installments/assignments/', { params }).then((r) => r.data),
  createAssignment: (payload) =>
    apiClient.post('/installments/assignments/', payload).then((r) => r.data),
  transferAssignment: (id, payload) =>
    apiClient.post(`/installments/assignments/${id}/transfer/`, payload).then((r) => r.data),
  listSchedule: (params) =>
    apiClient.get('/installments/schedule/', { params }).then((r) => r.data),
  adjustInstallment: (id, payload) =>
    apiClient.post(`/installments/schedule/${id}/adjust/`, payload).then((r) => r.data),
  refreshSurcharges: (applySurcharges = false) =>
    apiClient
      .post('/installments/refresh-surcharges/', { apply_surcharges: applySurcharges })
      .then((r) => r.data),
};

export const paymentsApi = {
  listSubmissions: (params) =>
    apiClient.get('/payments/submissions/', { params }).then((r) => r.data),
  submitProof: (formData) =>
    apiClient
      .post('/payments/submissions/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  approveSubmission: (id, notes = '') =>
    apiClient.post(`/payments/submissions/${id}/approve/`, { notes }).then((r) => r.data),
  rejectSubmission: (id, rejection_reason) =>
    apiClient
      .post(`/payments/submissions/${id}/reject/`, { rejection_reason })
      .then((r) => r.data),
  downloadProofBlob: (id) =>
    apiClient.get(`/payments/submissions/${id}/proof/`, { responseType: 'blob' }).then((r) => r.data),
  listPayments: (params) => apiClient.get('/payments/records/', { params }).then((r) => r.data),
  recordDirect: (payload) => apiClient.post('/payments/records/', payload).then((r) => r.data),
  listReceipts: (params) => apiClient.get('/payments/receipts/', { params }).then((r) => r.data),
  downloadReceiptBlob: (id) =>
    apiClient.get(`/payments/receipts/${id}/download/`, { responseType: 'blob' }).then((r) => r.data),
};

export const ledgerApi = {
  list: (params) => apiClient.get('/ledger/', { params }).then((r) => r.data),
  buyerLedger: (buyerId) => apiClient.get(`/ledger/buyer/${buyerId}/`).then((r) => r.data),
  plotLedger: (plotId) => apiClient.get(`/ledger/plot/${plotId}/`).then((r) => r.data),
  reconciliation: () => apiClient.get('/ledger/reconciliation/').then((r) => r.data),
  exportCsvBlob: () =>
    apiClient.get('/ledger/export/csv/', { responseType: 'blob' }).then((r) => r.data),
};

export const reportsApi = {
  getDashboard: () => apiClient.get('/reports/dashboard/').then((r) => r.data),
  getFinancialReport: (params) =>
    apiClient.get('/reports/financial/', { params }).then((r) => r.data),
  downloadReportBlob: (params) =>
    apiClient
      .get('/reports/financial/', { params, responseType: 'blob' })
      .then((r) => r.data),
};

export const notificationsApi = {
  subscribeEmail: (payload) =>
    apiClient.post('/notifications/subscribe/', payload, { skipAuth: true }).then((r) => r.data),
  list: (params) => apiClient.get('/notifications/', { params }).then((r) => r.data),
  markRead: (id) => apiClient.post(`/notifications/${id}/read/`).then((r) => r.data),
  markAllRead: () => apiClient.post('/notifications/read-all/').then((r) => r.data),
  getPreferences: () => apiClient.get('/notifications/preferences/').then((r) => r.data),
  updatePreferences: (payload) =>
    apiClient.patch('/notifications/preferences/', payload).then((r) => r.data),
  dispatchReminders: () =>
    apiClient.post('/notifications/dispatch-reminders/').then((r) => r.data),
};
