import api from './api';

export interface LocationSuggestion {
    municipio: string;
    departamento: string;
    total: number;
}

let cache: { data: LocationSuggestion[]; expires: number } | undefined;

export async function getLocations(signal: AbortSignal) {
    if (cache && cache.expires > Date.now()) return cache.data;

    const { data } = await api.get<LocationSuggestion[]>('/properties/ubicaciones', { signal });

    if (!Array.isArray(data)) throw new Error('Respuesta de ubicaciones no válida.');

    cache = { data, expires: Date.now() + 60_000 };
    return data;
}

function normalize(value: string) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

export function suggestLocations(locations: LocationSuggestion[], query: string) {
    const text = normalize(query);
    if (text.length < 2) return [];

    const ranked = locations.map((location) => {
        const city = normalize(location.municipio);
        const region = normalize(location.departamento);
        const rank = city === text ? 0
            : city.startsWith(text) ? 1
            : city.includes(text) ? 2
            : region.includes(text) ? 3
            : 4;

        return { location, rank };
    });

    return ranked
        .filter(({ rank }) => rank < 4)
        .sort((a, b) => a.rank - b.rank || b.location.total - a.location.total)
        .slice(0, 6)
        .map(({ location }) => location);
}