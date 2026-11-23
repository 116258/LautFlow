// api.js - pembungkus fetch untuk memanggil REST API LautFlow.

export async function api(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Server tidak dapat dihubungi. Pastikan server LautFlow masih berjalan.');
    err.network = true;
    throw err;
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* respons tanpa isi */
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || 'Permintaan gagal diproses.');
    err.status = res.status;
    err.details = (data && data.details) || null;
    throw err;
  }
  return data;
}

// Membuat query string dari objek, mengabaikan nilai kosong.
export function qs(params) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== '' && v != null) p.set(k, v);
  const s = p.toString();
  return s ? '?' + s : '';
}
