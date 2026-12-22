import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { Info, Mail, LogIn, LogOut, UserPlus, LayoutDashboard, Sun, Moon, Home } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LiquidNavbar, type LiquidNavItem } from '../ui/LiquidNavbar';
import MobileMenu, { isRouteActive, type MobileMenuItem } from './MobileMenu';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const PUBLIC_ITEMS: MobileMenuItem[] = [
    { label: 'Inicio', route: '/', icon: Home, group: 'main' },
    { label: 'Nosotros', route: '/about', icon: Info, group: 'main' },
    { label: 'Contacto', route: '/contact', icon: Mail, group: 'main' },
    { label: 'Ingresar', route: '/login', icon: LogIn, group: 'auth' },
    { label: 'Registrarse', route: '/register', icon: UserPlus, group: 'auth' },
];

const AUTHENTICATED_ITEMS: MobileMenuItem[] = [
    ...PUBLIC_ITEMS.slice(0, 3),
    { label: 'Panel', route: '/dashboard', icon: LayoutDashboard, group: 'main' },
];

const SHRINK_AFTER_PX = 50;
const SCROLL_TOLERANCE_PX = 8;
const DESKTOP_BREAKPOINT = '(min-width: 1024px)';

interface HamburgerIconProps {
    isOpen: boolean;
    reduceMotion: boolean;
}

function HamburgerIcon({
    isOpen,
    reduceMotion,
}: HamburgerIconProps) {
    const transition = reduceMotion
        ? { duration: 0 }
        : {
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1] as const,
        };

    return (
        <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="block shrink-0"
        >
            <motion.path
                initial={false}
                animate={{ d: isOpen ? 'M 5 5 L 19 19' : 'M 3 6 L 21 6' }}
                transition={transition}
            />

            <motion.path
                d="M 3 12 L 21 12"
                initial={false}
                animate={{ opacity: isOpen ? 0 : 1, scaleX: isOpen ? 0 : 1 }}
                transition={transition}
                style={{ transformOrigin: '12px 12px' }}
            />

            <motion.path initial={false} animate={{ d: isOpen ? 'M 19 5 L 5 19' : 'M 3 18 L 21 18' }} transition={transition} />
        </svg>
    );
}

export default function Navbar() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { pathname } = useLocation();
    const navigate = useNavigate();

    const reduceMotion = useReducedMotion() ?? false;
    const isDesktop = useMediaQuery(DESKTOP_BREAKPOINT);

    const [isScrolled, setIsScrolled] = useState(false);
    const [isScrollingDown, setIsScrollingDown] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [menuExiting, setMenuExiting] = useState(false);

    const isDark = theme === 'dark';
    const items = user ? AUTHENTICATED_ITEMS : PUBLIC_ITEMS;

    const routeIndex = items.findIndex((item) =>
        isRouteActive(pathname, item.route),
    );

    const activeIndex = Math.max(0, routeIndex);

    const { scrollY } = useScroll();

    const scrollAnchor = useRef(0);

    useMotionValueEvent(scrollY, 'change', (value) => {
        const current = Math.max(0, value);
        if (current <= SHRINK_AFTER_PX - SCROLL_TOLERANCE_PX) {
            setIsScrolled(false);
            setIsScrollingDown(false);
            scrollAnchor.current = current;
            return;
        }
        if (current > SHRINK_AFTER_PX) setIsScrolled(true);
        const delta = current - scrollAnchor.current;
        if (Math.abs(delta) < SCROLL_TOLERANCE_PX) return;
        setIsScrollingDown(delta > 0);
        scrollAnchor.current = current;
    });

    useEffect(() => {
        scrollAnchor.current = Math.max(0, scrollY.get());
        setIsScrolled(scrollAnchor.current > SHRINK_AFTER_PX);
    }, [scrollY]);

    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const openMenu = useCallback(() => {
        setMenuExiting(true);
        setMenuOpen(true);
    }, []);

    const toggleMenu = useCallback(() => {
        if (menuOpen) closeMenu();
        else openMenu();
    }, [menuOpen, closeMenu, openMenu]);

    const handleMenuExit = useCallback(() => {
        if (!menuOpen) setMenuExiting(false);
    }, [menuOpen]);

    const handleLogout = useCallback(() => {
        logout();
        closeMenu();
        navigate('/');
    }, [logout, closeMenu, navigate]);

    useEffect(() => closeMenu(), [pathname, closeMenu]);

    useEffect(() => {
        if (isDesktop) {
            closeMenu();
            setMenuExiting(false);
        } else {
            setIsHovered(false);
        }
    }, [isDesktop, closeMenu]);

    const liquidItems = useMemo<LiquidNavItem[]>(
        () =>
            items.map((item) => ({
                label: item.label,
                icon: <item.icon size={18} strokeWidth={1.8} />,
                fx: 'pop',
            })),
        [items],
    );

    const mobileMenuOpen = menuOpen && !isDesktop;

    const mobileLayerActive =
        !isDesktop && (mobileMenuOpen || menuExiting);

    const isCompact =
        isScrolled &&
        isScrollingDown &&
        !isHovered &&
        !mobileLayerActive;

    const containerClass = !isScrolled
        ? 'h-20 max-w-full w-full bg-transparent px-4 sm:px-8'
        : isCompact
            ? 'h-12 max-w-4xl w-full rounded-full bg-white/60 dark:bg-slate-900/60 shadow-md ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md px-4 scale-95'
            : 'h-16 max-w-5xl w-full rounded-full bg-white/80 dark:bg-slate-900/80 shadow-lg ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-xl px-4 scale-100';

    const controlClass = `
        relative grid h-11 w-11 shrink-0
        place-items-center border-0 bg-transparent
        p-0 text-slate-700 shadow-none
        transition-colors duration-200
        hover:text-sky-500
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-sky-500
        dark:text-slate-300
        dark:hover:text-sky-400
        motion-reduce:transition-none
    `;

    const themeControlClass = `
        ${controlClass}
        lg:rounded-full
        lg:bg-gray-100/80
        dark:lg:bg-slate-800/80
    `;

    return (
        <div
            id="homi-navigation-root"
            role={mobileLayerActive ? 'dialog' : undefined}
            aria-modal={mobileLayerActive ? true : undefined}
            aria-label={mobileLayerActive ? 'Menú de navegación' : undefined}
        >
            <motion.header
                initial={false}
                animate={{ y: 0 }}
                transition={
                    reduceMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.4,
                            ease: 'easeInOut',
                        }
                }
                className={`fixed inset-x-0 top-0 flex justify-center transition-[padding] duration-500 ease-in-out motion-reduce:transition-none ${mobileLayerActive ? 'z-[80] pointer-events-none' : 'z-50'} ${!mobileLayerActive && isScrolled ? 'pt-4 px-4' : 'pt-0 px-0'}`}
            >
                <div
                    className={`relative flex items-center justify-between transition-all duration-500 ease-in-out motion-reduce:transition-none ${mobileLayerActive ? 'h-20 w-full bg-transparent px-4 sm:px-8' : containerClass}`}
                    style={
                        mobileLayerActive
                            ? {
                                paddingTop: 'env(safe-area-inset-top)',
                                paddingRight:
                                    'max(1rem, env(safe-area-inset-right))',
                            }
                            : undefined
                    }
                    onMouseEnter={() => {
                        if (isDesktop) setIsHovered(true);
                    }}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <Link
                        to="/"
                        onClick={closeMenu}
                        tabIndex={mobileLayerActive ? -1 : undefined}
                        aria-hidden={mobileLayerActive || undefined}
                        className={`relative z-10 flex items-center gap-2 text-2xl font-bold tracking-tighter text-gray-900 dark:text-white transition-opacity duration-300 ${mobileLayerActive ? 'invisible opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
                    >
                        Homi
                        <span className="text-sky-500">.</span>
                    </Link>

                    {isDesktop && (
                        <div className="hidden flex-1 items-center justify-center lg:flex">
                            <LiquidNavbar
                                tone={isDark ? 'dark' : 'light'}
                                glass="clear"
                                border="none"
                                active={activeIndex}
                                sound={false}
                                items={liquidItems}
                                onChange={(index: number) => {
                                    const item = items[index];

                                    if (item) navigate(item.route);
                                }}
                            />
                        </div>
                    )}

                    <div className="relative z-10 flex items-center gap-1 pointer-events-auto sm:gap-2">
                        {user && (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 lg:flex"
                            >
                                <LogOut className="h-4 w-4" />
                                Salir
                            </button>
                        )}

                        <motion.button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? 'Activar tema claro' : 'Activar tema oscuro'}
                            title={isDark ? 'Tema claro' : 'Tema oscuro'}
                            whileTap={
                                reduceMotion
                                    ? undefined
                                    : { scale: 0.9 }
                            }
                            className={themeControlClass}
                        >
                            <span className="relative grid h-6 w-6 place-items-center">
                                <AnimatePresence initial={false}>
                                    <motion.span
                                        key={isDark ? 'sun' : 'moon'}
                                        initial={{ rotate: reduceMotion ? 0 : -45, scale: reduceMotion ? 1 : 0.65, opacity: 0 }}
                                        animate={{
                                            rotate: 0,
                                            scale: 1,
                                            opacity: 1,
                                        }}
                                        exit={{ rotate: reduceMotion ? 0 : 45, scale: reduceMotion ? 1 : 0.65, opacity: 0 }}
                                        transition={{ duration: reduceMotion ? 0 : 0.25 }}
                                        className="absolute inset-0 grid place-items-center"
                                    >
                                        {isDark ? (
                                            <Sun
                                                size={22}
                                                strokeWidth={1.8}
                                            />
                                        ) : (
                                            <Moon size={22} strokeWidth={1.8} />
                                        )}
                                    </motion.span>
                                </AnimatePresence>
                            </span>
                        </motion.button>

                        <motion.button
                            id="homi-mobile-menu-trigger"
                            type="button"
                            onClick={toggleMenu}
                            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls={mobileLayerActive ? 'homi-mobile-menu' : undefined}
                            whileTap={
                                reduceMotion
                                    ? undefined
                                    : { scale: 0.92 }
                            }
                            className={`${controlClass} lg:hidden`}
                        >
                            <HamburgerIcon
                                isOpen={mobileMenuOpen}
                                reduceMotion={reduceMotion}
                            />
                        </motion.button>
                    </div>
                </div>
            </motion.header>

            <MobileMenu
                isOpen={mobileMenuOpen}
                onClose={closeMenu}
                onExitComplete={handleMenuExit}
                items={items}
                isDark={isDark}
                user={user}
                onLogout={handleLogout}
            />
        </div>
    );
}
