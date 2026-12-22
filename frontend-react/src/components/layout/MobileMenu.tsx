import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion';
import { LogOut, ChevronRight, UserRound, type LucideIcon } from 'lucide-react';

export interface MobileMenuItem {
    label: string;
    route: string;
    icon: LucideIcon;
    group: 'main' | 'auth';
}

interface MobileMenuProps {
    isOpen: boolean;
    onClose: () => void;
    onExitComplete: () => void;
    items: MobileMenuItem[];
    isDark: boolean;
    user: {
        name: string;
        email: string;
    } | null;
    onLogout: () => void;
}

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

const PANEL_EASE = [0.22, 1, 0.36, 1] as const;

export function isRouteActive(pathname: string, route: string): boolean {
    return pathname === route || (route !== '/' && pathname.startsWith(`${route}/`));
}

function getInitials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

export default function MobileMenu({
    isOpen,
    onClose,
    onExitComplete,
    items,
    isDark,
    user,
    onLogout,
}: MobileMenuProps) {
    const { pathname } = useLocation();

    const reduceMotion = useReducedMotion() ?? false;

    const panelRef = useRef<HTMLDivElement>(null);

    const mainItems = items.filter((item) => item.group === 'main');
    const authItems = items.filter((item) => item.group === 'auth');

    // Bloqueo del desplazamiento y gestión del foco.
    useEffect(() => {
        if (!isOpen) return;

        const previousFocus =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;

        const previousOverflow = document.body.style.overflow;
        const previousOverscroll =
            document.body.style.overscrollBehavior;

        document.body.style.overflow = 'hidden';
        document.body.style.overscrollBehavior = 'none';

        const navigationRoot = document.getElementById(
            'homi-navigation-root',
        );

        const focusFrame = requestAnimationFrame(() => {
            panelRef.current?.focus({ preventScroll: true });
        });

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
            }

            if (event.key !== 'Tab') return;

            const focusableElements = Array.from(
                navigationRoot?.querySelectorAll<HTMLElement>(
                    FOCUSABLE_SELECTOR,
                ) ?? [],
            ).filter((element) => {
                return (
                    element.getClientRects().length > 0 &&
                    element.tabIndex >= 0 &&
                    !element.closest('[aria-hidden="true"]') &&
                    window.getComputedStyle(element).visibility !==
                        'hidden'
                );
            });

            if (focusableElements.length === 0) {
                event.preventDefault();
                panelRef.current?.focus();
                return;
            }

            const first = focusableElements[0];
            const last = focusableElements[focusableElements.length - 1];
            const active = document.activeElement;
            const inside = focusableElements.some((element) => element === active);
            if (!inside || active === (event.shiftKey ? first : last)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            cancelAnimationFrame(focusFrame);

            window.removeEventListener(
                'keydown',
                handleKeyDown,
            );

            document.body.style.overflow = previousOverflow;
            document.body.style.overscrollBehavior =
                previousOverscroll;

            if (
                previousFocus?.isConnected &&
                previousFocus.getClientRects().length > 0
            ) {
                previousFocus.focus({ preventScroll: true });
            }
        };
    }, [isOpen, onClose]);

    const duration = (seconds: number) => reduceMotion ? 0 : seconds;
    const eased = (seconds: number) => ({ duration: duration(seconds), ease: PANEL_EASE });
    const staggerOut = { staggerChildren: duration(0.02), staggerDirection: -1 };
    const staggerIn = { staggerChildren: duration(0.055) };
    const backdropVariants: Variants = {
        hidden: { opacity: 0, transition: { duration: duration(0.3) } },
        visible: { opacity: 1, transition: { duration: duration(0.4) } },
    };
    const panelVariants: Variants = {
        hidden: {
            x: '105%',
            borderTopLeftRadius: reduceMotion ? '28px' : '120px',
            borderBottomLeftRadius: reduceMotion ? '0px' : '90px',
            transition: eased(0.45),
        },
        visible: {
            x: '0%',
            borderTopLeftRadius: '28px',
            borderBottomLeftRadius: '0px',
            transition: {
                x: eased(0.55),
                borderTopLeftRadius: eased(0.65),
                borderBottomLeftRadius: eased(0.65),
            },
        },
    };
    const contentVariants: Variants = {
        hidden: { opacity: 0, transition: { duration: duration(0.12), ...staggerOut } },
        visible: {
            opacity: 1,
            transition: { duration: duration(0.2), delayChildren: duration(0.12), ...staggerIn },
        },
    };
    const groupVariants: Variants = {
        hidden: { transition: staggerOut },
        visible: { transition: staggerIn },
    };
    const itemVariants: Variants = {
        hidden: { opacity: 0, x: reduceMotion ? 0 : 20, transition: { duration: duration(0.15) } },
        visible: {
            opacity: 1,
            x: 0,
            transition: reduceMotion ? { duration: 0 } : {
                type: 'spring', stiffness: 340, damping: 28, mass: 0.7,
            },
        },
    };
    const profileVariants: Variants = {
        hidden: { opacity: 0, y: reduceMotion ? 0 : 10, transition: { duration: duration(0.15) } },
        visible: { opacity: 1, y: 0, transition: eased(0.35) },
    };

    const focusRing = 'focus-visible:outline-none focus-visible:ring-2';
    const tap = (scale: number) => reduceMotion ? undefined : { scale };
    const sectionLabelClass = `
        px-3 text-[10px] font-semibold uppercase
        tracking-[0.16em]
        ${isDark ? 'text-slate-400' : 'text-slate-500'}
    `;

    const separatorClass = `
        h-px w-full shrink-0
        ${isDark ? 'bg-white/10' : 'bg-slate-200/80'}
    `;

    return (
        <AnimatePresence
            initial={false}
            onExitComplete={onExitComplete}
        >
            {isOpen && (
                <motion.div
                    key="mobile-menu-layer"
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="fixed inset-0 z-[60] isolate lg:hidden"
                >
                    <motion.div
                        variants={backdropVariants}
                        onClick={onClose}
                        aria-hidden="true"
                        className={`absolute inset-0 backdrop-blur-[2px] ${isDark ? 'bg-black/60' : 'bg-sky-950/35'}`}
                    />

                    <motion.div
                        id="homi-mobile-menu"
                        ref={panelRef}
                        tabIndex={-1}
                        variants={panelVariants}
                        drag={reduceMotion ? false : 'x'}
                        dragConstraints={{
                            left: 0,
                            right: 0,
                        }}
                        dragElastic={{
                            left: 0,
                            right: 0.35,
                        }}
                        dragMomentum={false}
                        onDragEnd={(_, info) => {
                            if (
                                info.offset.x > 85 ||
                                (
                                    info.offset.x > 20 &&
                                    info.velocity.x > 550
                                )
                            ) {onClose();}
                        }}
                        className={`absolute inset-y-0 right-0 z-10 flex h-[100dvh] w-[78%] max-w-[390px] flex-col overflow-hidden rounded-tr-none rounded-br-none shadow-[-16px_0_60px_rgba(15,23,42,0.14)] outline-none transition-colors duration-300 motion-reduce:transition-none ${isDark ? 'bg-[#020617] text-slate-100' : 'bg-white text-slate-800'}`}
                        style={{
                            touchAction: 'pan-y',
                            borderTopRightRadius: 0,
                            borderBottomRightRadius: 0,
                            paddingTop:
                                'calc(5rem + env(safe-area-inset-top))',
                            paddingBottom:
                                'max(1rem, env(safe-area-inset-bottom))',
                            paddingRight:
                                'env(safe-area-inset-right)',
                        }}
                    >
                        <motion.div
                            variants={contentVariants}
                            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-2 sm:px-5 [scrollbar-width:thin]"
                        >
                            {user && (
                                <>
                                    <motion.div
                                        variants={profileVariants}
                                        className="px-3 pb-5 pt-2"
                                    >
                                        <div
                                            className={`mb-3 grid h-12 w-12 place-items-center rounded-full ${isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-50 text-sky-600'}`}
                                        >
                                            {getInitials(user.name) ? (
                                                <span className="text-base font-semibold">
                                                    {getInitials(user.name)}
                                                </span>
                                            ) : (
                                                <UserRound
                                                    size={24}
                                                    strokeWidth={1.7}
                                                />
                                            )}
                                        </div>

                                        <h2
                                            className={`break-words text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}
                                        >
                                            {user.name}
                                        </h2>

                                        <p
                                            className={`mt-1 break-all text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                                        >
                                            {user.email}
                                        </p>
                                    </motion.div>

                                    <motion.div
                                        variants={itemVariants}
                                        className={`${separatorClass} mb-5`}
                                    />
                                </>
                            )}

                            <motion.p
                                variants={itemVariants}
                                className={`${sectionLabelClass} mb-3 mt-2`}
                            >
                                Navegación
                            </motion.p>

                            <motion.nav
                                variants={groupVariants}
                                aria-label="Navegación móvil"
                            >
                                <motion.ul
                                    variants={groupVariants}
                                    className="space-y-1"
                                >
                                    {mainItems.map((item) => {
                                        const Icon = item.icon;

                                        const active = isRouteActive(
                                            pathname,
                                            item.route,
                                        );

                                        return (
                                            <motion.li
                                                key={item.route}
                                                variants={itemVariants}
                                                className="relative"
                                            >
                                                <Link
                                                    to={item.route}
                                                    onClick={onClose}
                                                    aria-current={active ? 'page' : undefined}
                                                    className={`relative isolate flex min-h-[48px] items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${focusRing} focus-visible:ring-sky-500 ${active ? isDark ? 'text-sky-400' : 'text-sky-700' : isDark ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                                                >
                                                    {active && (
                                                        <motion.span
                                                            layoutId="homi-mobile-active-item"
                                                            className={`absolute inset-0 -z-10 rounded-xl ${isDark ? 'bg-sky-500/10' : 'bg-sky-50'}`}
                                                            transition={
                                                                reduceMotion
                                                                    ? { duration: 0 }
                                                                    : {
                                                                        type: 'spring',
                                                                        stiffness: 350,
                                                                        damping: 30,
                                                                    }
                                                            }
                                                        />
                                                    )}

                                                    <motion.span
                                                        whileTap={tap(0.85)}
                                                        className={`grid h-6 w-6 shrink-0 place-items-center ${active ? 'text-sky-500' : isDark ? 'text-slate-400' : 'text-slate-500'}`}
                                                    >
                                                        <Icon
                                                            size={21}
                                                            strokeWidth={1.7}
                                                        />
                                                    </motion.span>

                                                    <span className="min-w-0 flex-1 break-words">
                                                        {item.label}
                                                    </span>

                                                    {active ? (
                                                        <motion.span
                                                            initial={
                                                                reduceMotion
                                                                    ? false
                                                                    : {
                                                                        scale: 0,
                                                                        opacity: 0,
                                                                    }
                                                            }
                                                            animate={{
                                                                scale: 1,
                                                                opacity: 1,
                                                            }}
                                                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500"
                                                        />
                                                    ) : (
                                                        <ChevronRight size={15} strokeWidth={1.5} className={`shrink-0 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
                                                    )}
                                                </Link>
                                            </motion.li>
                                        );
                                    })}
                                </motion.ul>
                            </motion.nav>

                            {!user && authItems.length > 0 && (
                                <>
                                    <motion.div variants={itemVariants} className={`${separatorClass} mb-5 mt-6`} />

                                    <motion.p
                                        variants={itemVariants}
                                        className={`${sectionLabelClass} mb-3`}
                                    >
                                        Mi cuenta
                                    </motion.p>

                                    <motion.div
                                        variants={groupVariants}
                                        className="space-y-2"
                                    >
                                        {authItems.map((item, index) => {
                                            const Icon = item.icon;

                                            const primary =
                                                index ===
                                                authItems.length - 1;

                                            const active = isRouteActive(
                                                pathname,
                                                item.route,
                                            );

                                            return (
                                                <motion.div
                                                    key={item.route}
                                                    variants={itemVariants}
                                                    whileTap={tap(0.97)}
                                                >
                                                    <Link
                                                        to={item.route}
                                                        onClick={onClose}
                                                        aria-current={active ? 'page' : undefined}
                                                        className={`flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl px-3 py-2.5 text-center text-sm font-semibold transition-colors ${focusRing} focus-visible:ring-sky-500 ${primary ? 'bg-sky-600 text-white hover:bg-sky-700' : isDark ? 'bg-white/5 text-slate-200 hover:bg-white/10' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                                                    >
                                                        <Icon
                                                            size={18}
                                                            strokeWidth={1.8}
                                                            className="shrink-0"
                                                        />

                                                        <span>
                                                            {item.label}
                                                        </span>
                                                    </Link>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                </>
                            )}

                            {user && (
                                <motion.div
                                    variants={groupVariants}
                                    className="mt-auto pt-6"
                                >
                                    <motion.div
                                        variants={itemVariants}
                                        className={`${separatorClass} mb-3`}
                                    />

                                    <motion.button
                                        type="button"
                                        variants={itemVariants}
                                        onClick={() => {
                                            onLogout();
                                            onClose();
                                        }}
                                        whileTap={tap(0.97)}
                                        className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${focusRing} focus-visible:ring-red-500 ${isDark ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
                                    >
                                        <LogOut
                                            size={20}
                                            strokeWidth={1.7}
                                            className="shrink-0"
                                        />

                                        <span>Cerrar sesión</span>
                                    </motion.button>
                                </motion.div>
                            )}
                        </motion.div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
