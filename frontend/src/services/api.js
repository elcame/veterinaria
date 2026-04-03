const API_URL = 'http://localhost/veterinaria/backend/api';

const fetchApi = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}/${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const clientesApi = {
  getAll: () => fetchApi('clientes.php'),
  getById: (id) => fetchApi(`clientes.php?id=${id}`),
  create: (data) => fetchApi('clientes.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('clientes.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`clientes.php?id=${id}`, { method: 'DELETE' }),
};

export const mascotasApi = {
  getAll: () => fetchApi('mascotas.php'),
  getById: (id) => fetchApi(`mascotas.php?id=${id}`),
  getByCliente: (clienteId) => fetchApi(`mascotas.php?cliente_id=${clienteId}`),
  create: (data) => fetchApi('mascotas.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('mascotas.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`mascotas.php?id=${id}`, { method: 'DELETE' }),
};

export const tiposAnimalesApi = {
  getAll: () => fetchApi('tipos_animales.php'),
  getById: (id) => fetchApi(`tipos_animales.php?id=${id}`),
  create: (data) => fetchApi('tipos_animales.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('tipos_animales.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`tipos_animales.php?id=${id}`, { method: 'DELETE' }),
};

export const razasApi = {
  getAll: () => fetchApi('razas.php'),
  getById: (id) => fetchApi(`razas.php?id=${id}`),
  getByTipo: (tipoId) => fetchApi(`razas.php?tipo_animal_id=${tipoId}`),
  create: (data) => fetchApi('razas.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('razas.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`razas.php?id=${id}`, { method: 'DELETE' }),
};

export const productosApi = {
  getAll: () => fetchApi('productos.php'),
  getById: (id) => fetchApi(`productos.php?id=${id}`),
  create: (data) => fetchApi('productos.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('productos.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`productos.php?id=${id}`, { method: 'DELETE' }),
};

export const serviciosApi = {
  getAll: () => fetchApi('servicios.php'),
  getById: (id) => fetchApi(`servicios.php?id=${id}`),
  create: (data) => fetchApi('servicios.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('servicios.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`servicios.php?id=${id}`, { method: 'DELETE' }),
};

export const historialApi = {
  getAll: () => fetchApi('historial.php'),
  getById: (id) => fetchApi(`historial.php?id=${id}`),
  getByMascota: (mascotaId) => fetchApi(`historial.php?mascota_id=${mascotaId}`),
  create: (data) => fetchApi('historial.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('historial.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`historial.php?id=${id}`, { method: 'DELETE' }),
};

export const alimentacionApi = {
  getAll: () => fetchApi('alimentacion.php'),
  getById: (id) => fetchApi(`alimentacion.php?id=${id}`),
  getByMascota: (mascotaId) => fetchApi(`alimentacion.php?mascota_id=${mascotaId}`),
  getAlertas: () => fetchApi('alimentacion.php?alertas=1'),
  create: (data) => fetchApi('alimentacion.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('alimentacion.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`alimentacion.php?id=${id}`, { method: 'DELETE' }),
};

export const facturasApi = {
  getAll: () => fetchApi('facturas.php'),
  getById: (id) => fetchApi(`facturas.php?id=${id}`),
  getByCliente: (clienteId) => fetchApi(`facturas.php?cliente_id=${clienteId}`),
  create: (data) => fetchApi('facturas.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('facturas.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`facturas.php?id=${id}`, { method: 'DELETE' }),
};

export const cotizacionesApi = {
  getAll: () => fetchApi('cotizaciones.php'),
  getById: (id) => fetchApi(`cotizaciones.php?id=${id}`),
  getByCliente: (clienteId) => fetchApi(`cotizaciones.php?cliente_id=${clienteId}`),
  create: (data) => fetchApi('cotizaciones.php', { method: 'POST', body: JSON.stringify(data) }),
  update: (data) => fetchApi('cotizaciones.php', { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchApi(`cotizaciones.php?id=${id}`, { method: 'DELETE' }),
};
