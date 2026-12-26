import type { ComponentPropsWithoutRef } from 'react';
import { useTheme, type Theme } from '../../context/ThemeContext';

import logoNegro from '../../assets/logos/homi-logo-negro.svg';
import logoBlanco from '../../assets/logos/homi-logo-blanco.svg';
import marcaNegra from '../../assets/logos/homi-marca-negro.svg';
import marcaBlanca from '../../assets/logos/homi-marca-blanco.svg';

const LOGOS = {
    completo: { light: logoNegro, dark: logoBlanco },
    compacto: { light: marcaNegra, dark: marcaBlanca },
} as const satisfies Record<string, Record<Theme, string>>;

export type LogoVariante = keyof typeof LOGOS;

export interface LogoProps
    extends Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'srcSet' | 'children'> {
    variante?: LogoVariante;
}

export function Logo({
    variante = 'completo',
    className = '',
    alt = 'Homi',
    draggable = false,
    width = 96,
    ...props
}: LogoProps) {
    const { theme } = useTheme();

    return (
        <img
            {...props}
            src={LOGOS[variante][theme]}
            alt={alt}
            width={width}
            draggable={draggable}
            className={`block h-auto select-none ${className}`}
        />
    );
}