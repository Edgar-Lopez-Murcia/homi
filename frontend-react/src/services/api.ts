import axios, { AxiosError } from 'axios';

const TOKEN_KEY = 'homi_token';
const DEFAULT_API_URL = 'http://localhost:3000/api';
const REQUEST_TIMEOUT_MS = 15_000;

interface ApiErrorBody {
    error?: string;
    message?: string;
}

export const tokenStorage = {
    get(): string | null {
        try {
            return localStorage.getItem(TOKEN_KEY);
        } catch {
            return null;
        }
    },

    set(token: string): boolean {
        try {
            localStorage.setItem(TOKEN_KEY, token);
            return true;
        } catch {
            return false;
        }
    },

    clear(): boolean {
        try {
            localStorage.removeItem(TOKEN_KEY);
            return true;
        } catch {
            return false;
        }
    },
};

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL?.trim() || DEFAULT_API_URL,
    timeout: REQUEST_TIMEOUT_MS,
    headers: {
        Accept: 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = tokenStorage.get();

    if (token) {
        config.headers.set('Authorization', `Bearer ${token}`);
    }

    return config;
});

const STATUS_MESSAGES: Record<number, string> = {
    400: 'La solicitud no es válida.',
    401: 'La autenticación no es válida o ha expirado.',
    403: 'No tienes permisos para realizar esta acción.',
    404: 'No se encontró el recurso solicitado.',
    409: 'La solicitud entra en conflicto con el estado actual.',
    422: 'Los datos enviados no son válidos.',
    429: 'Demasiadas solicitudes. Intenta nuevamente más tarde.',
    500: 'Error interno del servidor.',
    502: 'El servidor no está disponible temporalmente.',
    503: 'El servicio no está disponible temporalmente.',
    504: 'El servidor tardó demasiado en responder.',
};

export function isRequestCanceled(error: unknown): boolean {
    return axios.isCancel(error);
}

export function getApiError(error: unknown): string {
    if (!axios.isAxiosError<ApiErrorBody>(error)) {
        return 'Ocurrió un error inesperado.';
    }

    if (
        error.code === AxiosError.ECONNABORTED ||
        error.code === AxiosError.ETIMEDOUT
    ) {
        return 'El servidor tardó demasiado en responder.';
    }

    if (!error.response) {
        return 'No se pudo conectar con el servidor.';
    }

    const { status, data } = error.response;

    const message = [data?.error, data?.message].find(
        (value) => typeof value === 'string' && value.trim() !== '',
    );

    return message ?? STATUS_MESSAGES[status] ?? 'No se pudo completar la solicitud.';
}

export default api;