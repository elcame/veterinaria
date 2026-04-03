import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Mascotas from './pages/Mascotas';
import Productos from './pages/Productos';
import Servicios from './pages/Servicios';
import Historial from './pages/Historial';
import Facturas from './pages/Facturas';
import Alimentacion from './pages/Alimentacion';
import TiposAnimales from './pages/TiposAnimales';
import Razas from './pages/Razas';

import Cotizaciones from './pages/Cotizaciones';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/mascotas" element={<Mascotas />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/facturas" element={<Facturas />} />
          <Route path="/cotizaciones" element={<Cotizaciones />} />
          <Route path="/alimentacion" element={<Alimentacion />} />
          <Route path="/tipos-animales" element={<TiposAnimales />} />
          <Route path="/razas" element={<Razas />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
