import { Routes, Route, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import { LoadingScreen } from './components/ui/LoadingScreen';
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const VerificationForm = lazy(() => import('./pages/VerificationForm'));
const AddProperty = lazy(() => import('./pages/AddProperty'));
const PropertyDetail = lazy(() => import('./pages/PropertyDetail'));

const titulos: Record<string, string> = {
    '/': 'Encuentra tu próximo hogar',
    '/login': 'Iniciar sesión',
    '/register': 'Crear cuenta',
    '/dashboard': 'Mi panel',
    '/verificacion': 'Verificación',
    '/add-property': 'Publicar propiedad',
    '/about': 'Nosotros',
    '/contact': 'Contacto',
};

function obtenerTitulo(pathname: string) {
    const ruta = pathname.replace(/\/+$/, '') || '/';

    const titulo = ruta.startsWith('/propiedad/')
        ? 'Detalle de la propiedad'
        : titulos[ruta];

    return titulo ? `Homi | ${titulo}` : 'Homi';
}


function App() {
    // 1. Obtenemos la ruta actual
    const location = useLocation();
        useEffect(() => {
        document.title = obtenerTitulo(location.pathname);
    }, [location.pathname]);
    
    // 2. Definimos en qué rutas NO queremos ver el Navbar
    const hideNavbarRoutes = ['/register', '/login'];
    const showNavbar = !hideNavbarRoutes.includes(location.pathname);

    return (
        <div className="min-h-screen">
            
            {/* 3. Solo renderizamos el Navbar si showNavbar es true */}
            {showNavbar && <Navbar />}
            
            <main>
                <Suspense fallback={<LoadingScreen />}>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/verificacion" element={<VerificationForm />} />
                        <Route path="/propiedad/:id" element={<PropertyDetail />} /> 
                        <Route path="/add-property" element={<AddProperty />} />
                    </Routes>
                </Suspense>
            </main>
        </div>
    );
}

export default App;