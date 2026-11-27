import PropertyCard from '../components/PropertyCard';
import type { Property } from '../components/PropertyCard';

// Simulamos los datos que vendrían de tu backend (Mocks)
const propiedadesFalsas: Property[] = [
    {
        id: 1,
        title: "Apartamento moderno en el Poblado",
        price: 1500000,
        location: "Medellín, Antioquia",
        imageUrl: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 2,
        title: "Casa campestre con piscina",
        price: 3200000,
        location: "Cota, Cundinamarca",
        imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=800"
    },
    {
        id: 3,
        title: "Loft minimalista centro",
        price: 900000,
        location: "Bogotá, Cundinamarca",
        imageUrl: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800"
    }
];

export default function Home() {
    return (
        <div className="container mx-auto p-8">
            <h1 className="text-3xl font-bold text-sky-800 mb-6">
                Encuentra tu próximo hogar
            </h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {propiedadesFalsas.map((propiedad) => (
                    <PropertyCard key={propiedad.id} property={propiedad} />
                ))}
            </div>
        </div>
    );
}