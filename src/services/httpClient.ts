import { API_URL } from '../config/env';

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });
    } catch {
        throw new ApiError(
            'No se pudo conectar con el servidor. Inténtalo nuevamente.',
            0
        );
    }

    if (!response.ok) {
        throw new ApiError(
            `Error del servidor (${response.status})`,
            response.status
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}