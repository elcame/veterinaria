import { useState, useEffect } from 'react';
import { facturasApi, clientesApi, productosApi, serviciosApi } from '../services/api';
import { Plus, Edit, Trash2, Search, Eye } from 'lucide-react';

function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [formData, setFormData] = useState({
    cliente_id: '',
    estado: 'pendiente',
    metodo_pago: 'efectivo',
    items: [],
  });
  const [currentItem, setCurrentItem] = useState({
    tipo_item: 'producto',
    item_id: '',
    cantidad: 1,
    precio_unitario: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [facturasData, clientesData, productosData, serviciosData] = await Promise.all([
        facturasApi.getAll(),
        clientesApi.getAll(),
        productosApi.getAll(),
        serviciosApi.getAll(),
      ]);
      setFacturas(facturasData);
      setClientes(clientesData);
      setProductos(productosData);
      setServicios(serviciosData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    const item = currentItem.tipo_item === 'producto'
      ? productos.find(p => p.id === parseInt(currentItem.item_id))
      : servicios.find(s => s.id === parseInt(currentItem.item_id));
    
    if (item) {
      const newItem = {
        ...currentItem,
        item_id: parseInt(currentItem.item_id),
        cantidad: parseInt(currentItem.cantidad),
        precio_unitario: parseFloat(currentItem.precio_unitario),
        subtotal: parseInt(currentItem.cantidad) * parseFloat(currentItem.precio_unitario),
        item_nombre: item.nombre,
      };
      setFormData({ ...formData, items: [...formData.items, newItem] });
      setCurrentItem({ tipo_item: 'producto', item_id: '', cantidad: 1, precio_unitario: 0 });
    }
  };

  const handleRemoveItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const calculateTotal = () => {
    return formData.items.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, total: calculateTotal() };
      await facturasApi.create(data);
      setModalOpen(false);
      setFormData({ cliente_id: '', estado: 'pendiente', metodo_pago: 'efectivo', items: [] });
      loadData();
    } catch (error) {
      console.error('Error saving factura:', error);
    }
  };

  const handleView = async (factura) => {
    try {
      const fullFactura = await facturasApi.getById(factura.id);
      setViewing(fullFactura);
      setViewModalOpen(true);
    } catch (error) {
      console.error('Error loading factura:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar esta factura?')) {
      try {
        await facturasApi.delete(id);
        loadData();
      } catch (error) {
        console.error('Error deleting factura:', error);
      }
    }
  };

  const handleItemSelect = (e) => {
    const itemId = e.target.value;
    const item = currentItem.tipo_item === 'producto'
      ? productos.find(p => p.id === parseInt(itemId))
      : servicios.find(s => s.id === parseInt(itemId));
    
    if (item) {
      setCurrentItem({ ...currentItem, item_id: itemId, precio_unitario: item.precio });
    }
  };

  if (loading) return <div className="p-6">Cargando...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Facturas</h1>
        <button
          onClick={() => { setFormData({ cliente_id: '', estado: 'pendiente', metodo_pago: 'efectivo', items: [] }); setModalOpen(true); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus size={20} /> Nueva Factura
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {facturas.map((factura) => (
              <tr key={factura.id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-3">{factura.fecha?.split(' ')[0]}</td>
                <td className="px-4 py-3">{factura.cliente_nombre}</td>
                <td className="px-4 py-3">${parseFloat(factura.total).toFixed(2)}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-sm ${
                    factura.estado === 'pagada' ? 'bg-green-100 text-green-800' :
                    factura.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {factura.estado}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => handleView(factura)} className="text-green-600 hover:text-green-800 mr-2">
                    <Eye size={18} />
                  </button>
                  <button onClick={() => handleDelete(factura.id)} className="text-red-600 hover:text-red-800">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Nueva Factura */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Nueva Factura</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Cliente</label>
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
                <label className="block text-sm font-medium mb-1">Agregar Item</label>
                <div className="flex gap-2">
                  <select
                    value={currentItem.tipo_item}
                    onChange={(e) => setCurrentItem({ ...currentItem, tipo_item: e.target.value, item_id: '' })}
                    className="border rounded-lg px-3 py-2"
                  >
                    <option value="producto">Producto</option>
                    <option value="servicio">Servicio</option>
                  </select>
                  <select
                    value={currentItem.item_id}
                    onChange={handleItemSelect}
                    className="border rounded-lg px-3 py-2 flex-1"
                  >
                    <option value="">Selecciona {currentItem.tipo_item}</option>
                    {(currentItem.tipo_item === 'producto' ? productos : servicios).map(item => (
                      <option key={item.id} value={item.id}>{item.nombre} - ${item.precio}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Cantidad"
                    value={currentItem.cantidad}
                    onChange={(e) => setCurrentItem({ ...currentItem, cantidad: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-24"
                    min="1"
                  />
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Precio"
                    value={currentItem.precio_unitario}
                    onChange={(e) => setCurrentItem({ ...currentItem, precio_unitario: e.target.value })}
                    className="border rounded-lg px-3 py-2 w-32"
                  />
                  <button type="button" onClick={handleAddItem} className="bg-green-600 text-white px-4 py-2 rounded-lg">
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              {formData.items.length > 0 && (
                <div className="mb-4">
                  <table className="w-full border">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-2 py-1 text-left">Item</th>
                        <th className="px-2 py-1 text-center">Cant</th>
                        <th className="px-2 py-1 text-right">Precio</th>
                        <th className="px-2 py-1 text-right">Subtotal</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-2 py-1">{item.item_nombre}</td>
                          <td className="px-2 py-1 text-center">{item.cantidad}</td>
                          <td className="px-2 py-1 text-right">${item.precio_unitario}</td>
                          <td className="px-2 py-1 text-right">${item.subtotal.toFixed(2)}</td>
                          <td className="px-2 py-1 text-center">
                            <button type="button" onClick={() => handleRemoveItem(index)} className="text-red-600">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="text-right mt-2 font-bold text-xl">
                    Total: ${calculateTotal().toFixed(2)}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="pagada">Pagada</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Método de Pago</label>
                  <select
                    value={formData.metodo_pago}
                    onChange={(e) => setFormData({ ...formData, metodo_pago: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2"
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                    <option value="transferencia">Transferencia</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" disabled={formData.items.length === 0}>
                  Guardar Factura
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ver Factura */}
      {viewModalOpen && viewing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Factura #{viewing.id}</h2>
            <div className="mb-4">
              <p><strong>Cliente:</strong> {viewing.cliente_nombre}</p>
              <p><strong>Fecha:</strong> {viewing.fecha}</p>
              <p><strong>Estado:</strong> <span className={`px-2 py-1 rounded text-sm ${
                viewing.estado === 'pagada' ? 'bg-green-100 text-green-800' :
                viewing.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>{viewing.estado}</span></p>
              <p><strong>Método de Pago:</strong> {viewing.metodo_pago}</p>
            </div>
            <table className="w-full border mb-4">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-2 py-1 text-left">Item</th>
                  <th className="px-2 py-1 text-center">Cant</th>
                  <th className="px-2 py-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {viewing.items?.map((item, index) => (
                  <tr key={index} className="border-t">
                    <td className="px-2 py-1">{item.item_nombre}</td>
                    <td className="px-2 py-1 text-center">{item.cantidad}</td>
                    <td className="px-2 py-1 text-right">${parseFloat(item.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right font-bold text-xl mb-4">
              Total: ${parseFloat(viewing.total).toFixed(2)}
            </div>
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

export default Facturas;
