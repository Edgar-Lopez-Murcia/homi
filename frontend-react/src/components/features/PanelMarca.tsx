import { GradFlow } from "gradflow";
import { useDelayedRender } from "../../hooks/useDelayedRender";
import { useTheme } from "../../context/ThemeContext";

const COLORES_GRADIENTE = {
    light: { color1: "#007fff", color2: "#ffffff", color3: "#befff5" },
    dark: { color1: "#1e293b", color2: "#0f172a", color3: "#0284c7" }, // slate-800, slate-900, sky-600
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
        <aside className="hidden lg:flex lg:w-[60%] h-full flex-col justify-between p-12 lg:p-16 bg-white dark:bg-slate-900 relative overflow-hidden">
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

            <div className="relative z-10 flex items-center gap-2 text-gray-900 dark:text-white font-bold text-2xl tracking-tight">
                <svg
                    aria-hidden="true"
                    className="w-8 h-8 text-black dark:text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2.5"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                </svg>
                Homi<span className="text-black dark:text-white">.</span>
            </div>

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
