import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import VerificationForm from './pages/VerificationForm';
import AddProperty from './pages/AddProperty';
import PropertyDetail from './pages/PropertyDetail';

function App() {
    // 1. Obtenemos la ruta actual
    const location = useLocation();
    
    // 2. Definimos en qué rutas NO queremos ver el Navbar
    const hideNavbarRoutes = ['/register', '/login'];
    const showNavbar = !hideNavbarRoutes.includes(location.pathname);

    return (
        <div className="min-h-screen">
            
            {/* 3. Solo renderizamos el Navbar si showNavbar es true */}
            {showNavbar && <Navbar />}
            
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/verificacion" element={<VerificationForm />} />
                    <Route path="/propiedad/:id" element={<PropertyDetail />} /> 
                    <Route path="/add-property" element={<AddProperty />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;