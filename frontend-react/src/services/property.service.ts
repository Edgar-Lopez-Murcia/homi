import api from './api';

export const PROPERTY_TYPES = [
    'casa',
    'apartamento',
    'apartamento-estudio',
    'habitacion',
    'local',
] as const;

export const RENTAL_TYPES = [
    'Larga Estancia',
    'Corta Estancia',
    'Flexible',
] as const;

export const PROPERTY_STATUSES = [
    'disponible',
    'arrendado',
    'suspendido',
] as const;

export const PROPERTY_SORTS = [
    'precio_asc',
    'precio_desc',
    'likes_desc',
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type RentalType = (typeof RENTAL_TYPES)[number];
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];
export type PropertySort = (typeof PROPERTY_SORTS)[number];

export interface PropertyFilters {
    codigoCorto?: string;
    departamento?: string;
    municipio?: string;
    tipo?: PropertyType;
    tipoAlquiler?: RentalType;
    precioMin?: number;
    precioMax?: number;
    habitacionesMin?: number;
    bañosMin?: number;
    likesMin?: number;
    lat?: number;
    lng?: number;
    distanciaMax?: number;
    sort?: PropertySort;
    page?: number;
    limit?: number;
}

export interface PropertyZone {
    nombreZona: string;
    cantidad: number;
}

export interface PropertySummary {
    _id: string;
    codigoCorto: string;
    titulo: string;
    descripcion: string;
    tipo: PropertyType;
    tipoAlquiler: RentalType;
    imagenPrincipal: string;
    departamento: string;
    municipio: string;
    precio: number;
    likes: number;
    estado: PropertyStatus;
    distancia?: number;
    zonas: PropertyZone[];
}

export interface PropertiesResponse {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    inmuebles: PropertySummary[];
}

function cleanFilters(filters: PropertyFilters) {
    const params: Record<string, string | number> = {};

    for (const [key, value] of Object.entries(filters)) {
        if (typeof value === 'string') {
            const trimmed = value.trim();

            if (trimmed) params[key] = trimmed;
        } else if (typeof value === 'number' && Number.isFinite(value)) {
            params[key] = value;
        }
    }

    return params;
}

export async function getProperties(
    filters: PropertyFilters = {},
    signal?: AbortSignal,
): Promise<PropertiesResponse> {
    const { data } = await api.get<PropertiesResponse>('/properties', {
        params: cleanFilters(filters),
        signal,
    });

    return data;
}