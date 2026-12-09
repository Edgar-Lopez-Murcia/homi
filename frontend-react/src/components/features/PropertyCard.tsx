import { Link } from 'react-router-dom';

export interface Property {
    id: number;
    title: string;
    price: number;
    location: string;
    imageUrl: string;
}

interface PropertyCardProps {
    property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
    return (
        <div className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden hover:shadow-2xl 
            transition-all duration-300 border border-gray-100 dark:border-slate-700 relative">
            
            <div className="relative h-64 overflow-hidden">
                <img 
                    src={property.imageUrl} 
                    alt={property.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-sky-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-md">
                    En Arriendo
                </div>
            </div>
            
            <div className="p-5">
                <div className="flex items-center text-sm text-gray-500 mb-2">
                    <svg className="w-4 h-4 mr-1 text-sky-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                    </svg>
                    {property.location}
                </div>
                
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3 line-clamp-2 group-hover:text-sky-600 transition-colors">
                    {property.title}
                </h3>
                
                <div className="flex justify-between items-end mt-4 pt-4 border-t border-gray-100">
                    <div>
                        <p className="text-sm text-gray-400 dark:text-gray-400 font-medium">Precio mensual</p>
                        <p className="text-2xl font-extrabold text-sky-700 dark:text-sky-400">
                            ${property.price.toLocaleString('es-CO')}
                        </p>
                    </div>
                    
                    {/* Usamos Link en lugar de button */}
                    <Link 
                        to={`/propiedad/${property.id}`}
                        className="bg-sky-50 text-sky-600 p-3 rounded-full hover:bg-sky-500 hover:text-white transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
}