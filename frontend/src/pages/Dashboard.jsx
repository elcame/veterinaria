import { useState, useEffect } from 'react';
import { clientesApi, mascotasApi, facturasApi } from '../services/api';
import { Users, PawPrint, Receipt, TrendingUp, AlertCircle } from 'lucide-react';

function Dashboard() {
  const [stats, setStats] = useState({
    clientes: 0,
    mascotas: 0,
    facturasPendientes: 0,
    totalVentas: 0,
  });
  const [alertas, setAlertas] = useState([]);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [clientes, mascotas, facturas] = await Promise.all([
        clientesApi.getAll(),
        mascotasApi.getAll(),
        facturasApi.getAll(),
      ]);

      const pendientes = facturas.filter(f => f.estado === 'pendiente').length;
      const total = facturas.filter(f => f.estado === 'pagada').reduce((sum, f) => sum + parseFloat(f.total), 0);

      setStats({
        clientes: clientes.length,
        mascotas: mascotas.length,
        facturasPendientes: pendientes,
        totalVentas: total,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          icon={<Users className="w-8 h-8 text-blue-600" />}
          title="Clientes"
          value={stats.clientes}
          color="bg-blue-100"
        />
        <StatCard 
          icon={<PawPrint className="w-8 h-8 text-green-600" />}
          title="Mascotas"
          value={stats.mascotas}
          color="bg-green-100"
        />
        <StatCard 
          icon={<Receipt className="w-8 h-8 text-yellow-600" />}
          title="Facturas Pendientes"
          value={stats.facturasPendientes}
          color="bg-yellow-100"
        />
        <StatCard 
          icon={<TrendingUp className="w-8 h-8 text-purple-600" />}
          title="Ventas Totales"
          value={`$${stats.totalVentas.toFixed(2)}`}
          color="bg-purple-100"
        />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Bienvenido al Sistema de Veterinaria</h2>
        <p className="text-gray-600 mb-4">
          Este sistema te permite gestionar todos los aspectos de tu veterinaria:
        </p>
        <ul className="list-disc list-inside text-gray-600 space-y-2">
          <li>Gestión de clientes y sus mascotas</li>
          <li>Control de historial clínico</li>
          <li>Gestión de productos y servicios</li>
          <li>Facturación y pagos</li>
          <li>Alertas de alimentación</li>
        </ul>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, color }) {
  return (
    <div className={`${color} rounded-lg p-6 shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        {icon}
      </div>
    </div>
  );
}

export default Dashboard;
