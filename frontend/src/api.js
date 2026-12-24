export const API_URL = "https://localhost:7107/api";

export const getAuth = () => {
  try { return JSON.parse(localStorage.getItem("auth")); }
  catch { return null; }
};
export const saveAuth = (auth) => localStorage.setItem("auth", JSON.stringify(auth));
export const logout = () => {
  localStorage.removeItem("auth");
  window.location.reload();
};

export async function authFetch(url, options = {}) {
  const token = getAuth()?.token;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 401) logout(); // token missing or expired
  return res;
}

export async function api(path, options) {
  const res = await authFetch(`${API_URL}${path}`, options);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

export const jsonBody = (body, method = "POST") => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const statusClass = {
  Pending: "text-bg-warning",
  Approved: "text-bg-success",
  Rejected: "text-bg-danger",
};