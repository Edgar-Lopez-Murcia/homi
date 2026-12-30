import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { LogOut, Sun, Moon, Search, SlidersHorizontal, X } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { LiquidNavbar, type LiquidNavItem } from '../ui/LiquidNavbar';
import LocationSearch from './LocationSearch';
import MobileMenu from './MobileMenu';
import { PUBLIC_ITEMS, AUTHENTICATED_ITEMS, isRouteActive } from './navigation';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Logo } from '../ui/Logo';

const SHRINK_AFTER_PX = 50;
const SCROLL_TOLERANCE_PX = 8;
const DESKTOP_BREAKPOINT = '(min-width: 1024px)';

const CONTROL_CLASS = `
    grid h-11 w-11 shrink-0 place-items-center border-0 bg-transparent p-0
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
            className={`${CONTROL_CLASS} relative`}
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

    const [searching, setSearching] = useState(false);
    const [panel, setPanel] = useState<'menu' | 'filters' | null>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const root = useRef<HTMLDivElement>(null);
    const duration = reduceMotion ? 0 : 0.4;
    const slide = { duration, ease: [0.4, 0, 0.22, 1] as const };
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

    const closeSearch = useCallback(() => {
        setSearching(false);
        setPanel(null);
    }, []);

    useLayoutEffect(() => {
        if (!searching) return;

        const button = trigger.current;
        const { overflow } = document.body.style;
        document.body.style.overflow = 'hidden';

        // Mantiene el foco dentro del navbar sin crear un segundo diálogo.
        const siblings: HTMLElement[] = [];
        let node: HTMLElement | null = root.current;

        while (node && node !== document.body && node.parentElement) {
            for (const sibling of Array.from(node.parentElement.children)) {
                if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
                    sibling.inert = true;
                    siblings.push(sibling);
                }
            }
            node = node.parentElement;
        }

        return () => {
            siblings.forEach((element) => { element.inert = false; });
            document.body.style.overflow = overflow;
            requestAnimationFrame(() => button?.focus({ preventScroll: true }));
        };
    }, [searching]);

    function handleLogout() {
        closeSearch();
        logout();
        closeMenu();
        navigate('/');
    }

    useEffect(() => {
        closeMenu();
        closeSearch();
    }, [pathname, closeMenu, closeSearch]);

    useEffect(() => {
        setPanel(null);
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
    const isCompact = floating && !searching && isScrollingDown && !isHovered && !isFocusWithin;
    const containerClass = !floating
        ? 'h-20 max-w-full w-full bg-transparent px-4 sm:px-8'
        : isCompact
            ? 'h-12 max-w-4xl lg:h-[60px] lg:max-w-[68.5rem] lg:scale-100 w-full rounded-full bg-white/60 dark:bg-slate-900/60 shadow-md ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-md px-4 scale-95'
            : 'h-16 max-w-5xl lg:max-w-[70rem] w-full rounded-full bg-white/80 dark:bg-slate-900/80 shadow-lg ring-1 ring-black/5 dark:ring-white/10 backdrop-blur-xl px-4 scale-100';

    return (
        <div
            id="homi-navigation-root"
            className="text-[#0b132b] dark:text-[#f1f7ff]"
            ref={root}
            role={mobileLayerActive || searching ? 'dialog' : undefined}
            onKeyDown={(event) => {
                if (!searching || event.key !== 'Escape' || event.nativeEvent.isComposing) return;
                event.preventDefault();
                if (panel) setPanel(null);
                else closeSearch();
            }}
            aria-modal={mobileLayerActive || searching || undefined}
            aria-label={searching ? 'Buscar ubicación' : mobileLayerActive ? 'Menú de navegación' : undefined}
        >
            <AnimatePresence>
                {searching && (
                    <motion.div
                        aria-hidden="true"
                        className="fixed inset-0 z-40 bg-white/40 backdrop-blur-md dark:bg-slate-950/50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, pointerEvents: 'none' }}
                        transition={{ duration: duration * 0.6 }}
                        onClick={closeSearch}
                    />
                )}
            </AnimatePresence>

            <header
                className={`fixed inset-x-0 top-0 flex justify-center transition-[padding] duration-500 ease-in-out motion-reduce:transition-none ${mobileLayerActive ? 'z-[80] pointer-events-none' : 'z-50'} ${floating ? 'pt-4 px-4' : 'pt-0 px-0'}`}
            >
                <div
                    className={`relative flex items-center gap-1 sm:gap-2 xl:gap-3 lg:px-3 xl:px-6 transition-[height,max-width,padding,transform,scale,border-radius,background-color,box-shadow,backdrop-filter] duration-500 ease-in-out motion-reduce:transition-none ${containerClass}`}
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
                    {isDesktop && (
                        <motion.div
                            initial={false}
                            inert={searching}
                            animate={{ opacity: searching ? 0 : 1, x: searching ? -36 : 0 }}
                            transition={{ duration: duration * 0.55, delay: searching ? 0 : duration * 0.35 }}
                            className="absolute inset-x-0 mx-auto w-fit"
                        >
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
                        </motion.div>
                    )}

                    <div className="pointer-events-none relative flex h-11 min-w-0 flex-1 items-center">
                        <motion.div
                            initial={false}
                            inert={mobileLayerActive || (searching && !isDesktop)}
                            animate={{
                                x: searching ? (isDesktop ? 52 : -24) : 0,
                                opacity: mobileLayerActive || (searching && !isDesktop) ? 0 : 1,
                            }}
                            transition={slide}
                            className="pointer-events-auto"
                        >
                            <Link to="/" onClick={closeSearch}>
                                <Logo className="w-[84px] lg:w-[76px]" />
                            </Link>
                        </motion.div>

                        <AnimatePresence>
                            {searching && isDesktop && (
                                <motion.div
                                    key="menu"
                                    className="pointer-events-auto absolute left-0 z-20"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={slide}
                                >
                                    <button
                                        type="button"
                                        aria-label="Menú de navegación"
                                        aria-expanded={panel === 'menu'}
                                        className={CONTROL_CLASS}
                                        onClick={() => setPanel(panel === 'menu' ? null : 'menu')}
                                    >
                                        <HamburgerIcon isOpen={panel === 'menu'} reduceMotion={reduceMotion} />
                                    </button>
                                    {panel === 'menu' && (
                                        <nav className="absolute top-full mt-3 grid w-60 rounded-2xl bg-white p-3 shadow-xl dark:bg-slate-900">
                                            {items.map(({ label, route, icon: Icon }) => (
                                                <Link key={route} to={route} onClick={closeSearch} className="flex gap-3 rounded-xl p-3 hover:bg-sky-500/10">
                                                    <Icon size={20} />{label}
                                                </Link>
                                            ))}
                                            {user && (
                                                <button type="button" onClick={handleLogout} className="p-3 text-left">
                                                    Salir
                                                </button>
                                            )}
                                        </nav>
                                    )}
                                </motion.div>
                            )}

                            {searching && (
                                <LocationSearch
                                    key="search"
                                    panel={panel}
                                    dismissPanel={() => setPanel(null)}
                                    duration={duration}
                                />
                            )}
                        </AnimatePresence>

                        {!mobileLayerActive && (
                            <button
                                ref={trigger}
                                type={searching ? 'submit' : 'button'}
                                form={searching ? 'homi-search' : undefined}
                                aria-label={searching ? 'Seleccionar sugerencia' : 'Buscar inmuebles'}
                                aria-expanded={searching}
                                className={`${CONTROL_CLASS} pointer-events-auto absolute right-0`}
                                onClick={(event) => {
                                    if (searching) return;
                                    event.preventDefault();
                                    setSearching(true);
                                }}
                            >
                                <Search size={22} />
                            </button>
                        )}
                    </div>

                    <ThemeToggle isDark={isDark} onToggle={toggleTheme} reduceMotion={reduceMotion} />

                    <div className="relative hidden lg:flex lg:min-w-24">
                        <motion.div
                            initial={false}
                            inert={searching}
                            animate={{ x: searching ? 20 : 0, opacity: searching ? 0 : 1 }}
                            transition={{ duration: duration * 0.5, delay: searching ? 0 : duration * 0.4 }}
                        >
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
                                <div className="hidden items-center whitespace-nowrap lg:flex gap-4 xl:gap-6">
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
                        </motion.div>

                        <AnimatePresence>
                            {searching && (
                                <motion.div
                                    initial={{ opacity: 0, x: 16 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 16 }}
                                    transition={{ duration: duration * 0.5, delay: duration * 0.25 }}
                                    className="absolute inset-0 flex items-center justify-between"
                                >
                                    <button
                                        type="button"
                                        aria-label="Filtros"
                                        aria-expanded={panel === 'filters'}
                                        onClick={() => setPanel(panel === 'filters' ? null : 'filters')}
                                        className="flex h-10 items-center gap-2 rounded-full border border-current/20 px-3 text-sm"
                                    >
                                        <SlidersHorizontal size={18} />
                                        {!user && 'Filtros'}
                                    </button>
                                    <button type="button" aria-label="Cerrar búsqueda" onClick={closeSearch} className={CONTROL_CLASS}>
                                        <X size={22} />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    <motion.button
                        id="homi-mobile-menu-trigger"
                        type="button"
                        onClick={searching ? closeSearch : mobileMenuOpen ? closeMenu : () => setMenu('open')}
                        aria-label={searching ? 'Cerrar búsqueda' : mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={mobileMenuOpen}
                        aria-controls={mobileLayerActive ? 'homi-mobile-menu' : undefined}
                        whileTap={reduceMotion ? undefined : { scale: 0.92 }}
                        className={`${CONTROL_CLASS} lg:hidden`}
                    >
                        <HamburgerIcon isOpen={mobileMenuOpen || searching} reduceMotion={reduceMotion} />
                    </motion.button>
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
