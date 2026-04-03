import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  PawPrint, 
  Package, 
  Briefcase, 
  FileText, 
  Receipt, 
  FileClock,
  Utensils,
  Cat
} from 'lucide-react';

function Layout({ children }) {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/clientes', label: 'Clientes', icon: Users },
    { path: '/mascotas', label: 'Mascotas', icon: PawPrint },
    { path: '/productos', label: 'Productos', icon: Package },
    { path: '/servicios', label: 'Servicios', icon: Briefcase },
    { path: '/historial', label: 'Historial Clínico', icon: FileText },
    { path: '/cotizaciones', label: 'Cotizaciones', icon: FileClock },
    { path: '/facturas', label: 'Facturas', icon: Receipt },
    { path: '/alimentacion', label: 'Alimentación', icon: Utensils },
    { path: '/tipos-animales', label: 'Tipos/Razas', icon: Cat },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold">🐾 Veterinaria</h1>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-slate-700'
                    }`}
                  >
                    <Icon size={20} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="p-4 border-t border-slate-700 text-sm text-gray-400">
          Sistema de Gestión v1.0
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

export default Layout;
