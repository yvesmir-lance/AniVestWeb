async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || "Unexpected server response." };
  }

  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  me: () => request("/api/auth/me"),
  login: (payload) => request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request("/api/auth/logout", { method: "POST" }),
  updateProfile: (payload) => request("/api/auth/profile", { method: "PATCH", body: JSON.stringify(payload) }),

  getCooperatives: () => request("/api/cooperatives"),
  createCooperative: (payload) => request("/api/cooperatives", { method: "POST", body: JSON.stringify(payload) }),
  updateCooperative: (id, payload) => request(`/api/cooperatives/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  getRequests: () => request("/api/requests"),
  createRequest: (payload) => request("/api/requests", { method: "POST", body: JSON.stringify(payload) }),
  deleteRequest: (requestId) => request(`/api/requests/${encodeURIComponent(requestId)}`, { method: "DELETE" }),
  confirmQuote: (requestId, quoteId) =>
    request(`/api/requests/${encodeURIComponent(requestId)}/confirm`, {
      method: "POST",
      body: JSON.stringify({ quoteId }),
    }),

  getOrders: () => request("/api/orders"),
  advanceOrder: (orderId) => request(`/api/orders/${encodeURIComponent(orderId)}/advance`, { method: "PATCH" }),

  getSellerCoop: () => request("/api/seller/coop"),
  updateSellerCoop: (payload) => request("/api/seller/coop", { method: "PATCH", body: JSON.stringify(payload) }),

  getReports: () => request("/api/reports"),
  createReport: (payload) => request("/api/reports", { method: "POST", body: JSON.stringify(payload) }),
  updateReport: (id, payload) => request(`/api/reports/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  getAdminOverview: () => request("/api/admin/overview"),
  getAdminUsers: () => request("/api/admin/users"),
  createAdminUser: (payload) => request("/api/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  updateAdminUser: (id, payload) => request(`/api/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteAdminUser: (id) => request(`/api/admin/users/${id}`, { method: "DELETE" }),
};
