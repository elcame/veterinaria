import { useState, useEffect } from 'react';
import { razasApi, tiposAnimalesApi } from '../services/api';
import { Plus, Edit, Trash2, Search } from 'lucide-react';

function Razas() {
  const [razas, setRazas] = useState([]);
  const [tipos, setTipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ tipo_animal_id: '', nombre: '', descripcion: '' });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [razasData, tiposData] = await Promise.all([
        razasApi.getAll(),
        tiposAnimalesApi.getAll(),
      ]);
      setRazas(razasData);
      setTipos(tiposData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await razasApi.update({ ...formData, id: editing.id });
      } else {
        await razasApi.create(formData);
      }
      setModalOpen(false);
      setEditing(null);
      setFormData({ tipo_animal_id: '', nombre: '', descripcion: '' });
      loadData();
    } catch (error) {
      console.error('Error saving raza:', error);
    }
  };

  const handleEdit = (raza) => {
    setEditing(raza);
    setFormData({
      tipo_animal_id: raza.tipo_animal_id,
      nombre: raza.nombre,
      descripcion: raza.descripcion,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar esta raza?')) {
      try {
        await razasApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Error deleting raza:', error);
      }
    }
  };

  const filteredRazas = razas.filter(r => 
    r.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.tipo_animal_nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Razas</h1>
        <button
          onClick={() => { setEditing(null); setFormData({ tipo_animal_id: '', nombre: '', descripcion: '' }); setModalOpen(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nueva Raza
        </button>
      </div>

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar razas..."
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
              <th className="px-4 py-3 text-left">Tipo de Animal</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredRazas.map((raza) => (
              <tr key={raza.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{raza.nombre}</td>
                <td className="px-4 py-3">{raza.tipo_animal_nombre}</td>
                <td className="px-4 py-3">{raza.descripcion}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleEdit(raza)} className="text-blue-600 hover:text-blue-800 mr-2">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDelete(raza.id)} className="text-red-600 hover:text-red-800">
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
            <h2 className="text-xl font-bold mb-4">{editing ? 'Editar Raza' : 'Nueva Raza'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tipo de Animal</label>
                <select
                  value={formData.tipo_animal_id}
                  onChange={(e) => setFormData({ ...formData, tipo_animal_id: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Selecciona un tipo</option>
                  {tipos.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))}
                </select>
              </div>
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
                <label className="block text-sm font-medium mb-1">Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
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

export default Razas;
