import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const { user } = useAuth();

    // Si no hay usuario, no debería estar aquí (esto lo protegeremos después)
    if (!user) return null;

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold text-sky-800 mb-6">Mi Panel</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tarjeta de Estado de Verificación */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Estado de Cuenta</h2>
                    <div className="flex items-center gap-3 mb-4">
                        <span className="flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                        </span>
                        <p className="text-gray-600 font-medium">No verificado</p>
                    </div>
                    <p className="text-sm text-gray-500 mb-6">
                        Para poder subir propiedades a Homi, necesitamos verificar tu identidad por seguridad de todos.
                    </p>
                    <Link 
                        to="/verificacion"
                        className="inline-block bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                    >
                        Completar Verificación
                    </Link>
                </div>

                {/* Tarjeta de Mis Propiedades (Bloqueada) */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 opacity-60">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Mis Propiedades</h2>
                    <p className="text-gray-600 mb-4">Aún no tienes propiedades publicadas.</p>
                    <Link 
                        to="/add-property"
                        className="inline-block bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                    >
                        Subir Propiedad
                    </Link>
                </div>
            </div>
        </div>
    );
}