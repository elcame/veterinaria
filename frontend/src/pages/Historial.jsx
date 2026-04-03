import { useState, useEffect } from 'react';
import { historialApi, mascotasApi, productosApi } from '../services/api';
import { Plus, Edit, Trash2, Search, FileText, Calendar } from 'lucide-react';

function Historial() {
  const [historial, setHistorial] = useState([]);
  const [mascotas, setMascotas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [formData, setFormData] = useState({
    mascota_id: '',
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    veterinario: '',
    medicamentos: [],
  });
  const [currentMed, setCurrentMed] = useState({
    producto_id: '',
    cantidad: 1,
    dosis: '',
    frecuencia: '',
    duracion_dias: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [histData, mascotasData, productosData] = await Promise.all([
        historialApi.getAll(),
        mascotasApi.getAll(),
        productosApi.getAll(),
      ]);
      setHistorial(histData);
      setMascotas(mascotasData);
      setProductos(productosData.filter(p => p.categoria === 'Medicamentos'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedicamento = () => {
    const prod = productos.find(p => p.id === parseInt(currentMed.producto_id));
    if (prod) {
      const newMed = {
        ...currentMed,
        producto_id: parseInt(currentMed.producto_id),
        cantidad: parseInt(currentMed.cantidad),
        duracion_dias: parseInt(currentMed.duracion_dias),
        producto_nombre: prod.nombre,
      };
      setFormData({ ...formData, medicamentos: [...formData.medicamentos, newMed] });
      setCurrentMed({ producto_id: '', cantidad: 1, dosis: '', frecuencia: '', duracion_dias: '' });
    }
  };

  const handleRemoveMedicamento = (index) => {
    const newMeds = formData.medicamentos.filter((_, i) => i !== index);
    setFormData({ ...formData, medicamentos: newMeds });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await historialApi.create(formData);
      setModalOpen(false);
      setFormData({
        mascota_id: '',
        diagnostico: '',
        tratamiento: '',
        observaciones: '',
        veterinario: '',
        medicamentos: [],
      });
      loadData();
    } catch (error) {
      console.error('Error saving historial:', error);
    }
  };

  const handleView = async (item) => {
    try {
      const fullItem = await historialApi.getById(item.id);
      setViewing(fullItem);
      setViewModalOpen(true);
    } catch (error) {
      console.error('Error loading historial:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      try {
        await historialApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Error deleting historial:', error);
      }
    }
  };

  if (loading) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Historial Clínico</h1>
        <button
          onClick={() => { setFormData({ mascota_id: '', diagnostico: '', tratamiento: '', observaciones: '', veterinario: '', medicamentos: [] }); setModalOpen(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nueva Consulta
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Mascota</th>
              <th className="px-4 py-3 text-left">Diagnóstico</th>
              <th className="px-4 py-3 text-left">Veterinario</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {historial.map((item) => (
              <tr key={item.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{item.fecha?.split(' ')[0]}</td>
                <td className="px-4 py-3">{item.mascota_nombre}</td>
                <td className="px-4 py-3">{item.diagnostico?.substring(0, 50)}...</td>
                <td className="px-4 py-3">{item.veterinario}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleView(item)} className="text-green-600 hover:text-green-800 mr-2">
                    <FileText size={18} />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Nueva Consulta */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Nueva Consulta</h2>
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
                <label className="block text-sm font-medium mb-1">Veterinario</label>
                <input
                  type="text"
                  value={formData.veterinario}
                  onChange={(e) => setFormData({ ...formData, veterinario: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Diagnóstico</label>
                <textarea
                  value={formData.diagnostico}
                  onChange={(e) => setFormData({ ...formData, diagnostico: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  rows="3"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tratamiento</label>
                <textarea
                  value={formData.tratamiento}
                  onChange={(e) => setFormData({ ...formData, tratamiento: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  rows="3"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Observaciones</label>
                <textarea
                  value={formData.observaciones}
                  onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  rows="2"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Agregar Medicamento</label>
                <div className="flex gap-2">
                  <select
                    value={currentMed.producto_id}
                    onChange={(e) => setCurrentMed({ ...currentMed, producto_id: e.target.value })}
                    className="border rounded-lg px-3 py-2 flex-1"
                  >
                    <option value="">Selecciona medicamento</option>
                    {productos.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Cant"
                    value={currentMed.cantidad}
                    onChange={(e) => setCurrentMed({ ...currentMed, cantidad: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-20"
                    min="1"
                  />
                  <input
                    type="text"
                    placeholder="Dosis"
                    value={currentMed.dosis}
                    onChange={(e) => setCurrentMed({ ...currentMed, dosis: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-24"
                  />
                  <input
                    type="text"
                    placeholder="Frecuencia"
                    value={currentMed.frecuencia}
                    onChange={(e) => setCurrentMed({ ...currentMed, frecuencia: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-28"
                  />
                  <input
                    type="number"
                    placeholder="Días"
                    value={currentMed.duracion_dias}
                    onChange={(e) => setCurrentMed({ ...currentMed, duracion_dias: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-20"
                  />
                  <button type="button" onClick={handleAddMedicamento} className="bg-green-600 text-white px-4 py-2 rounded-lg">
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              {formData.medicamentos.length > 0 && (
                <div className="mb-4">
                  <table className="w-full border">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-2 py-1 text-left">Medicamento</th>
                        <th className="px-2 py-1 text-center">Cant</th>
                        <th className="px-2 py-1 text-left">Dosis</th>
                        <th className="px-2 py-1 text-left">Frecuencia</th>
                        <th className="px-2 py-1 text-center">Días</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.medicamentos.map((med, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-2 py-1">{med.producto_nombre}</td>
                          <td className="px-2 py-1 text-center">{med.cantidad}</td>
                          <td className="px-2 py-1">{med.dosis}</td>
                          <td className="px-2 py-1">{med.frecuencia}</td>
                          <td className="px-2 py-1 text-center">{med.duracion_dias}</td>
                          <td className="px-2 py-1 text-center">
                            <button type="button" onClick={() => handleRemoveMedicamento(index)} className="text-red-600">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Guardar Consulta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ver Detalle */}
      {viewModalOpen && viewing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Detalle de Consulta</h2>
            <div className="mb-4 space-y-2">
              <p><strong>Mascota:</strong> {viewing.mascota_nombre}</p>
              <p><strong>Fecha:</strong> {viewing.fecha}</p>
              <p><strong>Veterinario:</strong> {viewing.veterinario}</p>
            </div>
            <div className="mb-4">
              <h3 className="font-semibold mb-1">Diagnóstico:</h3>
              <p className="bg-gray-50 p-2 rounded">{viewing.diagnostico}</p>
            </div>
            {viewing.tratamiento && (
              <div className="mb-4">
                <h3 className="font-semibold mb-1">Tratamiento:</h3>
                <p className="bg-gray-50 p-2 rounded">{viewing.tratamiento}</p>
              </div>
            )}
            {viewing.observaciones && (
              <div className="mb-4">
                <h3 className="font-semibold mb-1">Observaciones:</h3>
                <p className="bg-gray-50 p-2 rounded">{viewing.observaciones}</p>
              </div>
            )}
            {viewing.medicamentos && viewing.medicamentos.length > 0 && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Medicamentos Recetados:</h3>
                <table className="w-full border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-2 py-1 text-left">Medicamento</th>
                      <th className="px-2 py-1 text-center">Cant</th>
                      <th className="px-2 py-1 text-left">Dosis</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewing.medicamentos.map((med, index) => (
                      <tr key={index} className="border-t">
                        <td className="px-2 py-1">{med.producto_nombre}</td>
                        <td className="px-2 py-1 text-center">{med.cantidad}</td>
                        <td className="px-2 py-1">{med.dosis} - {med.frecuencia} ({med.duracion_dias} días)</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={() => setViewModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Historial;
