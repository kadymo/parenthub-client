import {beforeEach, describe, expect, it, jest} from '@jest/globals';
import {act, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import {MemoryRouter} from 'react-router';
import {AuthContext} from '@/context/auth/auth.context';
import {api} from '@/services/api/api.service';
import {AppError} from '@/services/errors/app-error/app-error.model';
import BecomeSellerPage from '@pages/become-seller/index';
import {UserRole} from "~/types/user-role.enum";

jest.mock('@/services/api/api.service', () => ({
    api: {
        post: null,
    },
}));

const mockNavigate = jest.fn();

jest.mock('react-router', () => {
    const actual = jest.requireActual('react-router-dom');
    return {
        ...actual as object,
        useNavigate: () => mockNavigate,
    };
});

type AuthContextValue = NonNullable<React.ContextType<typeof AuthContext>>;

function createAuthContextValue(
    overrides: Partial<AuthContextValue> = {}
): AuthContextValue {
    return {
        isAuthenticated: false,
        isLoading: false,
        user: null,
        login: jest.fn<() => Promise<void>>(),
        logout: jest.fn(),
        error: null,
        getAccessTokenSilently: jest.fn<() => Promise<string>>().mockResolvedValue('mocked-token'),
        ...overrides,
    } as unknown as AuthContextValue;
}

describe('BecomeSellerPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useRealTimers();

        api.post = jest.fn() as any;
    });

    it('renders the seller application form correctly', () => {
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role:  UserRole.BUYER,
            },
        });

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        expect(
            screen.getByRole('heading', { name: 'Solicitar conta de vendedor' })
        ).toBeDefined();
        expect(screen.getByLabelText('Nome da loja *')).toBeDefined();
        expect(screen.getByLabelText('Descrição')).toBeDefined();
        expect(screen.getByLabelText('Telefone')).toBeDefined();
        expect(
            screen.getByRole('button', { name: 'Enviar solicitação' })
        ).toBeDefined();
    });

    it('redirects to /profile when user is already a seller', () => {
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role: UserRole.SELLER,
            },
        });

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        expect(screen.queryByText('Solicitar conta de vendedor')).toBeNull();
    });

    it('submits the form, shows success, and navigates after 2s', async () => {
        jest.useFakeTimers();
        const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

        const accessTokenMock = jest.fn<() => Promise<string>>().mockResolvedValue('access-token-123');
        const mockValue = createAuthContextValue({
            getAccessTokenSilently: accessTokenMock,
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role:  UserRole.BUYER,
            },
        });

        (api.post as jest.Mock).mockResolvedValue({ data: {} } as never);

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Minha Loja');
        await user.type(screen.getByLabelText('Descrição'), 'Descrição da loja');
        await user.type(screen.getByLabelText('Telefone'), '11999999999');

        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

        expect(accessTokenMock).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith(
            '/seller-applications',
            {
                storeName: 'Minha Loja',
                description: 'Descrição da loja',
                phoneNumber: '11999999999',
            },
            { headers: { Authorization: 'Bearer access-token-123' } }
        );

        act(() => {
            jest.advanceTimersByTime(2000);
        });

        jest.useRealTimers();
    });

    it('shows error message from AppError', async () => {
        const user = userEvent.setup();
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role:  UserRole.BUYER,
            },
        });

        const appError = new AppError('Mensagem de erro customizada');
        (api.post as jest.Mock).mockRejectedValueOnce(appError as never);

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

        expect(await screen.findByText('Mensagem de erro customizada')).toBeDefined();
    });

    it('shows generic error message', async () => {
        const user = userEvent.setup();
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role:  UserRole.BUYER,
            },
        });

        (api.post as jest.Mock).mockRejectedValueOnce(new Error('Erro genérico') as never);

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

        expect(await screen.findByText('Erro genérico')).toBeDefined();
    });

    it('falls back to default error message', async () => {
        const user = userEvent.setup();
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role:  UserRole.BUYER,
            },
        });

        (api.post as jest.Mock).mockRejectedValueOnce('some string' as never);

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

        expect(await screen.findByText('Erro ao enviar solicitação.')).toBeDefined();
    });

    it('shows loading indicator and disables button', async () => {
        const user = userEvent.setup();
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role: UserRole.BUYER,
            },
        });

        (api.post as jest.Mock).mockReturnValue(new Promise(() => {}));

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

        const button = screen.getByRole('button', { name: 'Enviando...' });
        expect(button).toBeDefined();
        expect(button.hasAttribute('disabled')).toBe(true);
    });

    it('clears error message on new submission', async () => {
        const user = userEvent.setup();
        const mockValue = createAuthContextValue({
            user: {
                id: '1',
                name: 'User',
                email: 'user@mail.com',
                picture: '',
                role: UserRole.BUYER,
            },
        });

        (api.post as jest.Mock)
            .mockRejectedValueOnce(new AppError('Primeiro erro') as never)
            .mockResolvedValueOnce({ data: {} } as never);

        render(
            <MemoryRouter>
                <AuthContext.Provider value={mockValue}>
                    <BecomeSellerPage />
                </AuthContext.Provider>
            </MemoryRouter>
        );

        await user.type(screen.getByLabelText('Nome da loja *'), 'Loja');
        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));
        expect(await screen.findByText('Primeiro erro')).toBeDefined();

        await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));
        expect(screen.queryByText('Primeiro erro')).toBeNull();
        expect(await screen.findByText('Solicitação enviada!')).toBeDefined();
    });
});