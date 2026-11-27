import PropertyCard from '../components/PropertyCard';
import { useProperties } from '../context/PropertyContext';

export default function Home() {
    // Obtenemos las propiedades desde el contexto global
    const { properties } = useProperties();

    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold text-sky-800 mb-6">
                Encuentra tu próximo hogar
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((propiedad) => (
                    <PropertyCard key={propiedad.id} property={propiedad} />
                ))}
            </div>
        </div>
    );
}