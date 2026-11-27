import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="bg-sky-600 p-4 text-white shadow-md">
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold tracking-wider">
                    Homi 🏠
                </Link>
                
                <div className="flex gap-4 items-center">
                    <Link to="/" className="hover:text-sky-200 transition-colors font-medium">Inicio</Link>
                    
                    {user ? (
                        // SI HAY USUARIO LOGUEADO
                        <div className="flex items-center gap-4">
                            <Link 
                                to="/dashboard" 
                                className="text-sm font-medium bg-sky-700 py-1 px-3 rounded-full hover:bg-sky-800 transition-colors truncate max-w-[150px]"
                            >
                                Hola, {user.name}
                            </Link>
                            <button 
                                onClick={logout}
                                className="text-sm font-medium hover:text-sky-200 transition-colors"
                            >
                                Salir
                            </button>
                        </div>
                    ) : (
                        // SI NO HAY USUARIO (Aquí agregamos el botón de Registro)
                        <div className="flex items-center gap-3">
                            <Link 
                                to="/login" 
                                className="text-sm font-medium hover:text-sky-200 transition-colors"
                            >
                                Ingresar
                            </Link>
                            <Link 
                                to="/register" 
                                className="bg-white text-sky-700 px-4 py-2 rounded-lg font-bold hover:bg-sky-50 transition-colors shadow-sm"
                            >
                                Registrarse
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}