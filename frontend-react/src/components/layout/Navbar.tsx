import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { LogOut, Sun, Moon } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LiquidNavbar, type LiquidNavItem } from '../ui/LiquidNavbar';
import MobileMenu from './MobileMenu';
import { PUBLIC_ITEMS, AUTHENTICATED_ITEMS, isRouteActive } from './navigation';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Logo } from '../ui/Logo';

const SHRINK_AFTER_PX = 50;
const SCROLL_TOLERANCE_PX = 8;
const DESKTOP_BREAKPOINT = '(min-width: 1024px)';

const CONTROL_CLASS = `
    relative grid h-11 w-11 shrink-0 place-items-center border-0 bg-transparent p-0
    text-slate-700 shadow-none transition-colors duration-200 hover:text-sky-500
    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500
    dark:text-slate-300 dark:hover:text-sky-400 motion-reduce:transition-none
`;

function useNavbarScroll() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isScrollingDown, setIsScrollingDown] = useState(false);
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

    return { isScrolled, isScrollingDown };
}

interface ThemeToggleProps {
    isDark: boolean;
    onToggle: () => void;
    reduceMotion: boolean;
}

function ThemeToggle({ isDark, onToggle, reduceMotion }: ThemeToggleProps) {
    const Icon = isDark ? Sun : Moon;

    return (
        <motion.button
            type="button"
            onClick={onToggle}
            aria-label={isDark ? 'Activar tema claro' : 'Activar tema oscuro'}
            title={isDark ? 'Tema claro' : 'Tema oscuro'}
            whileTap={reduceMotion ? undefined : { scale: 0.9 }}
            className={`${CONTROL_CLASS} lg:rounded-full lg:bg-gray-100/80 dark:lg:bg-slate-800/80`}
        >
            <span className="relative grid h-6 w-6 place-items-center">
                <AnimatePresence initial={false}>
                    <motion.span
                        key={isDark ? 'sun' : 'moon'}
                        initial={{ rotate: reduceMotion ? 0 : -45, scale: reduceMotion ? 1 : 0.65, opacity: 0 }}
                        animate={{ rotate: 0, scale: 1, opacity: 1 }}
                        exit={{ rotate: reduceMotion ? 0 : 45, scale: reduceMotion ? 1 : 0.65, opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.25 }}
                        className="absolute inset-0 grid place-items-center"
                    >
                        <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </motion.span>
                </AnimatePresence>
            </span>
        </motion.button>
    );
}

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

    const { isScrolled, isScrollingDown } = useNavbarScroll();
    const [isHovered, setIsHovered] = useState(false);
    const [isFocusWithin, setIsFocusWithin] = useState(false);
    const [menu, setMenu] = useState<'closed' | 'open' | 'closing'>('closed');

    const isDark = theme === 'dark';
    const items = user ? AUTHENTICATED_ITEMS : PUBLIC_ITEMS;

    const desktopItems = useMemo(
        () => items.filter((item) => item.group === 'main'),
        [items],
    );

    const activeIndex = desktopItems.findIndex((item) =>
        isRouteActive(pathname, item.route),
    );
    const mobileMenuOpen = !isDesktop && menu === 'open';
    const mobileLayerActive = !isDesktop && menu !== 'closed';

    const closeMenu = useCallback(() => {
        setMenu((state) => state === 'open' ? 'closing' : state);
    }, []);

    function handleLogout() {
        logout();
        closeMenu();
        navigate('/');
    }

    useEffect(closeMenu, [pathname, closeMenu]);

    useEffect(() => {
        if (isDesktop) setMenu('closed');
        else setIsHovered(false);
        setIsFocusWithin(false);
    }, [isDesktop]);

    const liquidItems = useMemo<LiquidNavItem[]>(
    () =>
        desktopItems.map((item) => ({
            label: item.label,
            icon: <item.icon size={18} strokeWidth={1.8} />,
            fx: 'pop',
        })),
    [desktopItems],
);

    const floating = isScrolled && !mobileLayerActive;
    const isCompact = floating && isScrollingDown && !isHovered && !isFocusWithin;
    const containerClass = !floating
        ? 'h-20 max-w-full w-full bg-transparent px-4 sm:px-8'
        : isCompact
            ? 'h-12 max-w-4xl lg:h-[60px] lg:max-w-[60rem] lg:scale-100 w-full rounded-full bg-white/60 dark:bg-slate-900/60 shadow-md ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md px-4 scale-95'
            : 'h-16 max-w-5xl w-full rounded-full bg-white/80 dark:bg-slate-900/80 shadow-lg ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-xl px-4 scale-100';

    return (
        <div
            id="homi-navigation-root"
            role={mobileLayerActive ? 'dialog' : undefined}
            aria-modal={mobileLayerActive ? true : undefined}
            aria-label={mobileLayerActive ? 'Menú de navegación' : undefined}
        >
            <header
                className={`fixed inset-x-0 top-0 flex justify-center transition-[padding] duration-500 ease-in-out motion-reduce:transition-none ${mobileLayerActive ? 'z-[80] pointer-events-none' : 'z-50'} ${floating ? 'pt-4 px-4' : 'pt-0 px-0'}`}
            >
                <div
                    className={`relative flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] transition-[height,max-width,padding,transform,scale,border-radius,background-color,box-shadow,backdrop-filter] duration-500 ease-in-out motion-reduce:transition-none ${containerClass}`}
                    style={
                        mobileLayerActive
                            ? {
                                paddingTop: 'env(safe-area-inset-top)',
                                paddingRight: 'max(1rem, env(safe-area-inset-right))',
                            }
                            : undefined
                    }
                    onMouseEnter={() => {
                        if (isDesktop) setIsHovered(true);
                    }}
                    onMouseLeave={() => setIsHovered(false)}
                    onFocus={(event) => setIsFocusWithin(event.target.matches(':focus-visible'))}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocusWithin(false);
                    }}
                >
                    <Link
                        to="/"
                        onClick={closeMenu}
                        tabIndex={mobileLayerActive ? -1 : undefined}
                        aria-hidden={mobileLayerActive || undefined}
                        className={`relative z-10 flex items-center gap-2 lg:justify-self-start text-2xl font-bold tracking-tighter text-gray-900 dark:text-white transition-opacity duration-300 ${mobileLayerActive ? 'invisible opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'}`}
                    >
                        <Logo className="w-[84px] lg:w-[76px]" />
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
                                    const item = desktopItems[index];

                                    if (item) navigate(item.route);
                                }}
                            />
                        </div>
                    )}

                    <div className="relative z-10 flex items-center gap-1 pointer-events-auto sm:gap-2 lg:justify-self-end lg:gap-4">

                        <ThemeToggle
                            isDark={isDark}
                            onToggle={toggleTheme}
                            reduceMotion={reduceMotion}
                        />

                        {user ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 lg:flex"
                            >
                                <LogOut className="h-4 w-4" />
                                Salir
                            </button>
                        ) : (
                            <div className="hidden items-center whitespace-nowrap lg:flex gap-6">
                                <Link
                                    to="/login"
                                    className="rounded-md text-sm font-medium text-[#0b132b] transition-colors hover:text-blue-600 focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-white dark:hover:text-blue-300"
                                >
                                    Iniciar sesión
                                </Link>

                                <Link
                                    to="/register"
                                    className="inline-flex h-9 items-center rounded-full bg-[#0b132b] text-[13px] font-semibold text-white transition-colors motion-safe:active:scale-95 hover:bg-[#172554] focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-white dark:text-[#0b132b] dark:hover:bg-slate-200 px-[19px]"
                                >
                                    Registrarse
                                </Link>
                            </div>
                        )}

                        <motion.button
                            id="homi-mobile-menu-trigger"
                            type="button"
                            onClick={mobileMenuOpen ? closeMenu : () => setMenu('open')}
                            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={mobileMenuOpen}
                            aria-controls={mobileLayerActive ? 'homi-mobile-menu' : undefined}
                            whileTap={reduceMotion ? undefined : { scale: 0.92 }}
                            className={`${CONTROL_CLASS} lg:hidden`}
                        >
                            <HamburgerIcon
                                isOpen={mobileMenuOpen}
                                reduceMotion={reduceMotion}
                            />
                        </motion.button>
                    </div>
                </div>
            </header>

            <MobileMenu
                isOpen={mobileMenuOpen}
                onClose={closeMenu}
                layerActive={mobileLayerActive}
                onExitComplete={() => setMenu((state) => state === 'closing' ? 'closed' : state)}
                items={items}
                isDark={isDark}
                user={user}
                onLogout={handleLogout}
            />
        </div>
    );
}
