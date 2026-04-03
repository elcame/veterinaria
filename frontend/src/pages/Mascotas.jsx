import { useState, useEffect } from 'react';
import { mascotasApi, clientesApi, razasApi } from '../services/api';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

function Mascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [razas, setRazas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    cliente_id: '',
    raza_id: '',
    fecha_nacimiento: '',
    peso: '',
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [mascotasData, clientesData, razasData] = await Promise.all([
        mascotasApi.getAll(),
        clientesApi.getAll(),
        razasApi.getAll(),
      ]);
      setMascotas(mascotasData);
      setClientes(clientesData);
      setRazas(razasData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, peso: parseFloat(formData.peso) };
      if (editing) {
        await mascotasApi.update({ ...data, id: editing.id });
      } else {
        await mascotasApi.create(data);
      }
      setModalOpen(false);
      setEditing(null);
      setFormData({ nombre: '', cliente_id: '', raza_id: '', fecha_nacimiento: '', peso: '' });
      loadData();
    } catch (error) {
      console.error('Error saving mascota:', error);
    }
  };

  const handleEdit = (mascota) => {
    setEditing(mascota);
    setFormData({
      nombre: mascota.nombre,
      cliente_id: mascota.cliente_id,
      raza_id: mascota.raza_id,
      fecha_nacimiento: mascota.fecha_nacimiento,
      peso: mascota.peso,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar esta mascota?')) {
      try {
        await mascotasApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Error deleting mascota:', error);
      }
    }
  };

  const filteredMascotas = mascotas.filter(m => 
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.cliente_nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.raza_nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Mascotas</h1>
        <button
          onClick={() => { setEditing(null); setFormData({ nombre: '', cliente_id: '', raza_id: '', fecha_nacimiento: '', peso: '' }); setModalOpen(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nueva Mascota
        </button>
      </div>

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar mascotas..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Dueño</th>
              <th className="px-4 py-3 text-left">Raza</th>
              <th className="px-4 py-3 text-left">Nacimiento</th>
              <th className="px-4 py-3 text-left">Peso (kg)</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredMascotas.map((mascota) => (
              <tr key={mascota.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{mascota.nombre}</td>
                <td className="px-4 py-3">{mascota.cliente_nombre}</td>
                <td className="px-4 py-3">{mascota.raza_nombre}</td>
                <td className="px-4 py-3">{mascota.fecha_nacimiento}</td>
                <td className="px-4 py-3">{mascota.peso}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(mascota)} className="text-blue-600 hover:text-blue-800 mr-2">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(mascota.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editing ? 'Editar Mascota' : 'Nueva Mascota'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Dueño</label>
                <select
                  value={formData.cliente_id}
                  onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Selecciona un cliente</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre} {c.apellido}</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Raza</label>
                <select
                  value={formData.raza_id}
                  onChange={(e) => setFormData({ ...formData, raza_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Selecciona una raza</option>
                  {razas.map(r => (
                    <option key={r.id} value={r.id}>{r.nombre} ({r.tipo_animal_nombre})</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Fecha de Nacimiento</label>
                <input
                  type="date"
                  value={formData.fecha_nacimiento}
                  onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Peso (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.peso}
                  onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  {editing ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Mascotas;
