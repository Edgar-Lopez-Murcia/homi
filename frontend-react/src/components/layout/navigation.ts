import { Home, Info, Mail, LogIn, UserPlus, LayoutDashboard, type LucideIcon } from 'lucide-react';

export interface NavigationItem {
    label: string;
    route: string;
    icon: LucideIcon;
    group: 'main' | 'auth';
}

const MAIN_ITEMS: NavigationItem[] = [
    { label: 'Inicio', route: '/', icon: Home, group: 'main' },
    { label: 'Nosotros', route: '/about', icon: Info, group: 'main' },
    { label: 'Contacto', route: '/contact', icon: Mail, group: 'main' },
];

export const PUBLIC_ITEMS: NavigationItem[] = [
    ...MAIN_ITEMS,
    { label: 'Ingresar', route: '/login', icon: LogIn, group: 'auth' },
    { label: 'Registrarse', route: '/register', icon: UserPlus, group: 'auth' },
];

export const AUTHENTICATED_ITEMS: NavigationItem[] = [
    ...MAIN_ITEMS,
    { label: 'Panel', route: '/dashboard', icon: LayoutDashboard, group: 'main' },
];

export function isRouteActive(pathname: string, route: string): boolean {
    return pathname === route || (route !== '/' && pathname.startsWith(`${route}/`));
}
