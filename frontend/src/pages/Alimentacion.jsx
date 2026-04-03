import { useState, useEffect } from 'react';
import { alimentacionApi, mascotasApi, productosApi } from '../services/api';
import { Plus, Edit, Trash2, AlertTriangle, Phone } from 'lucide-react';

function Alimentacion() {
  const [alimentaciones, setAlimentaciones] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [mascotas, setMascotas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    mascota_id: '',
    producto_id: '',
    cantidad_diaria_gramos: '',
    fecha_inicio_bolsa: '',
    alerta_dias_previos: 3,
    telefono_contacto: '',
    notas: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [alimData, alertasData, mascotasData, productosData] = await Promise.all([
        alimentacionApi.getAll(),
        alimentacionApi.getAlertas(),
        mascotasApi.getAll(),
        productosApi.getAll(),
      ]);
      setAlimentaciones(alimData);
      setAlertas(alertasData);
      setMascotas(mascotasData);
      setProductos(productosData.filter(p => p.categoria === 'Alimentos'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await alimentacionApi.create({
        ...formData,
        cantidad_diaria_gramos: parseInt(formData.cantidad_diaria_gramos),
        alerta_dias_previos: parseInt(formData.alerta_dias_previos),
      });
      setModalOpen(false);
      setFormData({
        mascota_id: '',
        producto_id: '',
        cantidad_diaria_gramos: '',
        fecha_inicio_bolsa: '',
        alerta_dias_previos: 3,
        telefono_contacto: '',
        notas: '',
      });
      loadData();
    } catch (error) {
      console.error('Error saving alimentacion:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await alimentacionApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Error deleting alimentacion:', error);
      }
    }
  };

  const getDiasRestantes = (fechaEstimada) => {
    const hoy = new Date();
    const fin = new Date(fechaEstimada);
    const diff = Math.ceil((fin - hoy) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const displayData = activeTab === 'alertas' ? alertas : alimentaciones;

  if (loading) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Control de Alimentación</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nuevo Registro
        </button>
      </div>

      {/* Alertas */}
      {alertas.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="text-red-600" size={24} />
            <h2 className="text-lg font-semibold text-red-800">Alertas - Comida por acabarse</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alertas.map((alerta) => (
              <div key={alerta.id} className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-red-500">
                <p className="font-semibold">{alerta.mascota_nombre}</p>
                <p className="text-sm text-gray-600">{alerta.producto_nombre}</p>
                <p className="text-sm text-red-600 font-medium">
                  Se acaba en {getDiasRestantes(alerta.fecha_estimada_fin)} días
                </p>
                {alerta.telefono_contacto && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <Phone size={14} /> {alerta.telefono_contacto}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('todos')}
          className={`px-4 py-2 rounded-lg ${activeTab === 'todos' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Todos los registros
        </button>
        <button
          onClick={() => setActiveTab('alertas')}
          className={`px-4 py-2 rounded-lg ${activeTab === 'alertas' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
        >
          Solo alertas
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Mascota</th>
              <th className="px-4 py-3 text-left">Alimento</th>
              <th className="px-4 py-3 text-left">Cantidad diaria (g)</th>
              <th className="px-4 py-3 text-left">Stock (kg)</th>
              <th className="px-4 py-3 text-left">Termina</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {displayData.map((item) => {
              const diasRestantes = getDiasRestantes(item.fecha_estimada_fin);
              const esAlerta = diasRestantes <= item.alerta_dias_previos;
              
              return (
                <tr key={item.id} className={`border-t hover:bg-gray-50 ${esAlerta ? 'bg-red-50' : ''}`}>
                  <td className="px-4 py-3">{item.mascota_nombre}</td>
                  <td className="px-4 py-3">{item.producto_nombre}</td>
                  <td className="px-4 py-3">{item.cantidad_diaria_gramos}g</td>
                  <td className="px-4 py-3">{item.peso_kg} kg</td>
                  <td className="px-4 py-3">
                    <span className={esAlerta ? 'text-red-600 font-semibold' : ''}>
                      {item.fecha_estimada_fin} ({diasRestantes} días)
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Nuevo Control de Alimentación</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Mascota</label>
                <select
                  value={formData.mascota_id}
                  onChange={(e) => setFormData({ ...formData, mascota_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Selecciona una mascota</option>
                  {mascotas.map(m => (
                    <option key={m.id} value={m.id}>{m.nombre} ({m.cliente_nombre})</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Alimento (Producto)</label>
                <select
                  value={formData.producto_id}
                  onChange={(e) => setFormData({ ...formData, producto_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Selecciona un alimento</option>
                  {productos.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre} ({p.peso_kg} kg)</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Cantidad diaria (gramos)</label>
                <input
                  type="number"
                  value={formData.cantidad_diaria_gramos}
                  onChange={(e) => setFormData({ ...formData, cantidad_diaria_gramos: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Fecha de inicio de bolsa</label>
                <input
                  type="date"
                  value={formData.fecha_inicio_bolsa}
                  onChange={(e) => setFormData({ ...formData, fecha_inicio_bolsa: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Alertar días antes</label>
                <input
                  type="number"
                  value={formData.alerta_dias_previos}
                  onChange={(e) => setFormData({ ...formData, alerta_dias_previos: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  min="1"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Teléfono de contacto (para alertar)</label>
                <input
                  type="tel"
                  value={formData.telefono_contacto}
                  onChange={(e) => setFormData({ ...formData, telefono_contacto: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Notas</label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alimentacion;
