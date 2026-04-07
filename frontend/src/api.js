const base =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "";

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem("auth");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredAuth(data) {
  localStorage.setItem("auth", JSON.stringify(data));
}

export function clearStoredAuth() {
  localStorage.removeItem("auth");
}

export async function apiFetch(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (auth?.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }
  const url = `${base}${path}`;
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || "Invalid response" };
  }
  if (!res.ok) {
    const err = new Error(data?.message || res.statusText);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}
