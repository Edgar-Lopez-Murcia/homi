import PropertyCard from '../components/features/PropertyCard';
import { useProperties } from '../context/PropertyContext';

export default function Home() {
    const { properties } = useProperties();

    return (
        <div className="container mx-auto p-8 bg-gray-50 dark:bg-slate-900 min-h-screen pt-24">
            <h1 className="text-3xl font-bold text-sky-800 dark:text-sky-400 mb-6">
                Encuentra tu próximo hogar
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((propiedad) => (
                    <PropertyCard key={propiedad.id} property={propiedad} />
                ))}
            </div>

            {/* Añadimos más secciones para forzar el scroll */}
            <div className="mt-20">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Propiedades destacadas</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {properties.map((propiedad) => (
                        <PropertyCard key={`featured-${propiedad.id}`} property={propiedad} />
                    ))}
                </div>
            </div>

            {/* Sección de "Cómo funciona" */}
            <div className="mt-20 py-16 bg-white dark:bg-slate-800 rounded-3xl p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">¿Cómo funciona Homi?</h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Encuentra tu hogar ideal en tres simples pasos: busca, contacta y mudate. 
                    Nuestra plataforma te conecta directamente con los arrendadores sin intermediarios.
                </p>
            </div>
        </div>
    );
}