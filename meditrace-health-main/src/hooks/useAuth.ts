import { useState, useCallback } from 'react';
import { authApi, tokenStorage } from '@/integrations/django/client';

interface AuthState {
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

/**
 * Hook de autenticação para a API Django.
 * Uso:
 *   const { login, logout, isAuthenticated, isLoading, error } = useAuth();
 */
export function useAuth() {
    const [state, setState] = useState<AuthState>({
        isAuthenticated: !!tokenStorage.get(),
        isLoading: false,
        error: null,
    });

    const login = useCallback(async (username: string, password: string) => {
        setState((s) => ({ ...s, isLoading: true, error: null }));
        try {
            await authApi.login(username, password);
            setState({ isAuthenticated: true, isLoading: false, error: null });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Credenciais inválidas.';
            setState({ isAuthenticated: false, isLoading: false, error: message });
        }
    }, []);

    const logout = useCallback(() => {
        authApi.logout();
        setState({ isAuthenticated: false, isLoading: false, error: null });
    }, []);

    return { ...state, login, logout };
}
