import { Routes, Route, Link } from 'react-router-dom';

// Componentes temporales para probar las rutas
const Home = () => <div className="p-8"><h2 className="text-2xl font-bold">Página de Inicio 🏠</h2><p>Aquí irá el buscador y las propiedades.</p></div>;
const Login = () => <div className="p-8"><h2 className="text-2xl font-bold">Iniciar Sesión 🔐</h2><p>Aquí irá el formulario.</p></div>;

function App() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Barra de Navegación Temporal */}
            <nav className="bg-blue-600 p-4 text-white flex gap-4">
                <Link to="/" className="font-bold hover:text-blue-200">Inicio</Link>
                <Link to="/login" className="font-bold hover:text-blue-200">Login</Link>
            </nav>

            {/* Aquí se renderizan las páginas según la URL */}
            <main className="p-4">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;