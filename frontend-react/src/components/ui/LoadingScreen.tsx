import { motion } from "framer-motion";
import { Logo } from './Logo';

export function LoadingScreen() {
    return (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#F7F7F5] dark:bg-slate-950 z-[9999]">
            
            {/* Animación del Logo/Ícono */}
            <div className="relative flex items-center justify-center mb-6">
                {/* Círculo exterior que pulsa */}
                <motion.div
                    className="absolute w-24 h-24 rounded-full border-2 border-sky-500/30 dark:border-sky-400/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
                
                {/* Círculo interior que gira */}
                <motion.div
                    className="absolute w-16 h-16 rounded-full border-t-2 border-r-2 border-sky-600 dark:border-sky-400"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />

                {/* Casa de Homi en el centro */}
                <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Logo variante="compacto" className="w-8" />
                </motion.div>
            </div>

            {/* Textos con animación de opacidad */}
            <motion.h2 
                className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                Cargando
            </motion.h2>
            
            <motion.p 
                className="text-sm text-gray-500 dark:text-gray-400 font-medium"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
            >
                Preparando tu próximo hogar...
            </motion.p>
        </div>
    );
}