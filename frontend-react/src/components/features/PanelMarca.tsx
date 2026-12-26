import { GradFlow } from "gradflow";
import { useDelayedRender } from "../../hooks/useDelayedRender";
import { useTheme } from "../../context/ThemeContext";
import { Logo } from '../ui/Logo';

const COLORES_GRADIENTE = {
    light: { color1: "#007fff", color2: "#ffffff", color3: "#befff5" },
    dark: { color1: "#020617", color2: "#0f172a", color3: "#0973ff" }, // slate-800, slate-900, sky-600
} as const;

const ENLACES_PIE = [
    { etiqueta: "Privacidad", href: "#" },
    { etiqueta: "Términos", href: "#" },
    { etiqueta: "Contacto", href: "#" },
] as const;

const RETRASO_FONDO_MS = 300;

export function PanelMarca() {
    const { theme } = useTheme();
    const fondoListo = useDelayedRender(RETRASO_FONDO_MS);
    const colores = theme === "light" ? COLORES_GRADIENTE.light : COLORES_GRADIENTE.dark;

    return (
        <aside className="hidden lg:flex lg:w-[60%] h-full flex-col justify-between p-12 lg:p-16 bg-transparent relative overflow-hidden">
            {fondoListo && (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 z-0 opacity-60 dark:opacity-40 pointer-events-none"
                >
                    <GradFlow
                        config={{ type: "caustics", ...colores, speed: 0.6, scale: 1, noise: 0 }}
                        interactive
                    />
                </div>
            )}

            <Logo className="relative z-10 w-28" />

            <div className="relative z-10">
                <h2 className="text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-4">
                    Encuentra el hogar <br /> de tus sueños.
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                    Únete a la comunidad de arriendos más grande del país. Publica o encuentra propiedades fácilmente.
                </p>
            </div>

            <nav
                aria-label="Enlaces legales"
                className="relative z-10 flex gap-4 text-sm text-gray-400 dark:text-gray-500 pb-4"
            >
                {ENLACES_PIE.map(({ etiqueta, href }) => (
                    <a key={etiqueta} href={href} className="hover:text-black dark:hover:text-white transition-colors">
                        {etiqueta}
                    </a>
                ))}
            </nav>
        </aside>
    );
}
