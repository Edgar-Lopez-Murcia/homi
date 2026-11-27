import { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';
import type { Property } from '../components/PropertyCard';

interface PropertyContextType {
    properties: Property[];
    addProperty: (property: Omit<Property, 'id'>) => void;
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined);

// Datos iniciales (los mismos que teníamos en Home)
const initialProperties: Property[] = [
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

export function PropertyProvider({ children }: { children: ReactNode }) {
    const [properties, setProperties] = useState<Property[]>(initialProperties);

    const addProperty = (newProperty: Omit<Property, 'id'>) => {
        // Generamos un ID aleatorio para la nueva propiedad
        const propertyWithId: Property = {
            ...newProperty,
            id: Date.now() 
        };
        setProperties([propertyWithId, ...properties]); // La ponemos de primera
    };

    return (
        <PropertyContext.Provider value={{ properties, addProperty }}>
            {children}
        </PropertyContext.Provider>
    );
}

export function useProperties() {
    const context = useContext(PropertyContext);
    if (!context) {
        throw new Error('useProperties debe ser usado dentro de un PropertyProvider');
    }
    return context;
}