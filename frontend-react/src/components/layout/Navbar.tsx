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
        <nav className={`bg-sky-600 dark:bg-slate-900 p-4 text-white shadow-md fixed w-full top-0 z-50 transition-transform duration-300 ${
            isVisible ? 'translate-y-0' : '-translate-y-full'
        }`}>
            <div className="container mx-auto flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold tracking-wider">
                    Homi 🏠
                </Link>
                
                <div className="flex gap-4 items-center">
                    {/* 1. El botón de tema ahora está aquí, siempre visible */}
                    <button 
                        onClick={toggleTheme} 
                        className="p-2 rounded-full hover:bg-sky-700 transition-colors"
                        aria-label="Cambiar tema"
                    >
                        {theme === 'light' ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        )}
                    </button>

                    <Link to="/" className="hover:text-sky-200 transition-colors font-medium">Inicio</Link>
                    
                    {/* 2. La condición solo aplica para los botones de Login/Registro o Perfil */}
                    {user ? (
                        <div className="flex items-center gap-4">
                            <Link to="/dashboard" className="text-sm font-medium bg-sky-700 py-1 px-3 rounded-full hover:bg-sky-800 transition-colors truncate max-w-[150px]">
                                Hola, {user.name}
                            </Link>
                            <button onClick={logout} className="text-sm font-medium hover:text-sky-200 transition-colors">
                                Salir
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link to="/login" className="text-sm font-medium hover:text-sky-200 transition-colors">
                                Ingresar
                            </Link>
                            <Link to="/register" className="bg-white text-sky-700 px-4 py-2 rounded-lg font-bold hover:bg-sky-50 transition-colors shadow-sm">
                                Registrarse
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}