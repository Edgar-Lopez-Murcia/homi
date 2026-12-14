import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useScroll, useMotionValueEvent, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Info, Mail, LogIn, LogOut, UserPlus, LayoutDashboard, Sun, Moon, Home, type LucideIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LiquidNavbar, type LiquidNavItem } from '../ui/LiquidNavbar';

type HomiNavItem = {
    label: string;
    route: string;
    icon: LucideIcon;
};

const PUBLIC_ITEMS: HomiNavItem[] = [
    { label: 'Inicio', route: '/', icon: Home },
    { label: 'Nosotros', route: '/about', icon: Info },
    { label: 'Contacto', route: '/contact', icon: Mail },
    { label: 'Ingresar', route: '/login', icon: LogIn },
    { label: 'Registrarse', route: '/register', icon: UserPlus },
];

const AUTHENTICATED_ITEMS: HomiNavItem[] = [
    ...PUBLIC_ITEMS.slice(0, 3),
    { label: 'Panel', route: '/dashboard', icon: LayoutDashboard },
];

const SHRINK_AFTER_PX = 50;

function isRouteActive(pathname: string, route: string): boolean {
    if (route === '/') return pathname === '/';
    return pathname === route || pathname.startsWith(`${route}/`);
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const reduceMotion = useReducedMotion() ?? false;

    const [isScrolled, setIsScrolled] = useState(false);
    const [isScrollingDown, setIsScrollingDown] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const isDark = theme === 'dark';
    const items = user ? AUTHENTICATED_ITEMS : PUBLIC_ITEMS;
    const routeIndex = items.findIndex((item) => isRouteActive(pathname, item.route));
    const activeIndex = Math.max(0, routeIndex);

    const { scrollY } = useScroll();
    
    useMotionValueEvent(scrollY, 'change', (current) => {
        const previous = scrollY.getPrevious() ?? 0;
        setIsScrolled(current > SHRINK_AFTER_PX);
        if (current > previous) setIsScrollingDown(true);
        else if (current < previous) setIsScrollingDown(false);
    });

    const handleLogout = () => { logout(); navigate('/'); };

    const liquidItems: LiquidNavItem[] = items.map(item => ({
        label: item.label,
        icon: <item.icon size={18} strokeWidth={1.8} />,
        fx: 'pop'
    }));

    const isCompact = isScrolled && isScrollingDown && !isHovered;
    const isMid = isScrolled && (!isScrollingDown || isHovered);

    return (
        <motion.header
            animate={{ y: 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: 'easeInOut' }}
            className={`fixed inset-x-0 top-0 z-50 flex justify-center transition-all duration-500 ease-in-out ${
                isScrolled ? 'pt-4 px-4' : 'pt-0 px-0'
            }`}
        >
            {/* 
              CONTENEDOR EXTERNO.
              Aquí está el truco: cuando NO hay scroll (!isScrolled), el contenedor es TOTALMENTE TRANSPARENTE.
              No tiene fondo, ni borde, ni sombra.
            */}
            <div
                className={`relative flex items-center justify-between transition-all duration-500 ease-in-out ${
                    !isScrolled
                        ? 'h-20 max-w-full w-full bg-transparent px-4 sm:px-8' // <-- Totalmente limpio (sin ring, sin shadow)
                        : isCompact
                        ? 'h-12 max-w-4xl w-full rounded-full bg-white/60 dark:bg-slate-900/60 shadow-md ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md px-4 scale-95'
                        : 'h-16 max-w-5xl w-full rounded-full bg-white/80 dark:bg-slate-900/80 shadow-lg ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-xl px-4 scale-100'
                }`}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* 1. LOGO */}
                <Link to="/" className="relative z-10 flex items-center gap-2 text-2xl font-bold tracking-tighter text-gray-900 dark:text-white">
                    Homi<span className="text-sky-500">.</span>
                </Link>

                {/* 2. MENÚ CENTRAL */}
                <div className="hidden md:flex items-center justify-center flex-1">
                    <LiquidNavbar
                        tone={isDark ? 'dark' : 'light'}
                        glass="clear" // Quita el fondo del componente de agua
                        // Le pasamos la prop border="none" solo cuando NO hay scroll
                        // para que no se vea el contorno interior en el estado inicial.
                        // Nota: Esto asume que añadiste la propiedad "border" a LiquidNavbar.
                        border={isScrolled ? "default" : "none"} 
                        active={activeIndex}
                        sound={false}
                        items={liquidItems}
                        onChange={(index: number) => {
                            const item = items[index];
                            if (item) navigate(item.route);
                        }}
                    />
                </div>

                {/* 3. CONTROLES */}
                <div className="relative z-10 flex items-center gap-2">
                    {user && (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="hidden md:flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        >
                            <LogOut className="h-4 w-4" />
                            Salir
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Cambiar tema"
                        className="grid h-10 w-10 place-items-center rounded-full bg-gray-100/80 text-gray-600 transition-colors hover:text-black dark:bg-slate-800/80 dark:text-gray-300 dark:hover:text-white"
                    >
                        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </button>
                </div>
            </div>
        </motion.header>
    );
}