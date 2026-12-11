import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    useEffect(() => {
        const controlNavbar = () => {
            if (typeof window !== 'undefined') {
                // Ocultar al bajar, mostrar al subir
                if (window.scrollY > lastScrollY && window.scrollY > 100) {
                    setIsVisible(false);
                } else {
                    setIsVisible(true);
                }
                setLastScrollY(window.scrollY);
            }
        };

        if (typeof window !== 'undefined') {
            window.addEventListener('scroll', controlNavbar);
            return () => window.removeEventListener('scroll', controlNavbar);
        }
    }, [lastScrollY]);

    return (
        <nav className={`bg-sky-600 dark:bg-slate-900 text-white shadow-md fixed w-full top-0 z-50 transition-transform duration-300 ${
            isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}>
            <div className="container mx-auto flex justify-between items-center h-16 px-4">
                {/* Logo */}
                <Link 
                    to="/" 
                    className="flex items-center gap-2 text-2xl font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-white/50 rounded-lg px-2 py-1"
                    aria-label="Homi - Ir al inicio"
                >
                    Homi 🏠
                </Link>
                
                <div className="flex gap-2 sm:gap-4 items-center">
                    {/* Botón de Tema */}
                    <button 
                        onClick={toggleTheme} 
                        className="p-2 rounded-full hover:bg-white/10 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-white/50"
                        aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                    >
                        {theme === 'light' ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        )}
                    </button>

                    {/* Enlace Inicio (Oculto en móviles muy pequeños) */}
                    <Link to="/" className="hidden sm:block hover:text-sky-200 dark:hover:text-sky-400 transition-colors font-medium focus:outline-none focus:underline">
                        Inicio
                    </Link>
                    
                    {/* Autenticación */}
                    {user ? (
                        <div className="flex items-center gap-2 sm:gap-4">
                            <Link 
                                to="/dashboard" 
                                className="text-sm font-medium bg-sky-700 dark:bg-slate-800 py-1.5 px-3 rounded-full hover:bg-sky-800 dark:hover:bg-slate-700 transition-colors truncate max-w-[150px] focus:outline-none focus:ring-2 focus:ring-white/50"
                            >
                                Hola, {user.name}
                            </Link>
                            <button 
                                onClick={logout} 
                                className="text-sm font-medium hover:text-sky-200 dark:hover:text-sky-400 transition-colors focus:outline-none focus:underline"
                            >
                                Salir
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 sm:gap-3">
                            <Link 
                                to="/login" 
                                className="text-sm font-medium hover:text-sky-200 dark:hover:text-sky-400 transition-colors focus:outline-none focus:underline"
                            >
                                Ingresar
                            </Link>
                            <Link 
                                to="/register" 
                                className="bg-white text-sky-700 dark:bg-sky-500 dark:text-white px-3 sm:px-4 py-2 rounded-lg font-bold hover:bg-sky-50 dark:hover:bg-sky-400 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-300"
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