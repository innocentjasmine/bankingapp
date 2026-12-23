import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { inject, computed } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import { pipe, switchMap, tap } from 'rxjs';
import { CardApiService } from '../services/card-api.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
    Card,
    CardRequestRequest,
    ActivateCardRequest,
    ChangePinRequest,
    SetCardLimitsRequest,
    CardTransactionResponse,
    CardLimitsResponse,
    CardStatisticsResponse,
    CardTypesResponse
} from '../../../core/models';
import { Page } from '../../../core/models';

type CardState = {
    cards: Card[];
    selectedCard: Card | null;
    transactions: CardTransactionResponse[];
    limits: CardLimitsResponse | null;
    statistics: CardStatisticsResponse | null;
    cardTypes: string[];
    loading: boolean;
    error: string | null;
    totalElements: number;
    totalPages: number;
    page: number;
    size: number;
};

const initialState: CardState = {
    cards: [],
    selectedCard: null,
    transactions: [],
    limits: null,
    statistics: null,
    cardTypes: [],
    loading: false,
    error: null,
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 20,
};

export const CardStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withComputed(({ cards, selectedCard }) => ({
        activeCardsCount: computed(() => cards().filter((c) => c.status === 'ACTIVE').length),
        blockedCardsCount: computed(() => cards().filter((c) => c.status === 'BLOCKED').length),
        selectedCardTransactions: computed(() => []), // Placeholder if needed
    })),
    withMethods((store, cardApi = inject(CardApiService), notificationService = inject(NotificationService)) => ({
        loadCards: rxMethod<{ page?: number; size?: number; type?: string; status?: string }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ page = 0, size = 20, type, status }) =>
                    cardApi.getCards(undefined, type, status, page, size).pipe(
                        tapResponse({
                            next: (response) =>
                                patchState(store, {
                                    cards: response.content,
                                    totalElements: response.totalElements,
                                    totalPages: response.totalPages,
                                    page: response.number,
                                    size: response.size,
                                    loading: false,
                                }),
                            error: (error: any) =>
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to load cards',
                                }),
                        })
                    )
                )
            )
        ),

        loadCard: rxMethod<number>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap((id) =>
                    cardApi.getCard(id).pipe(
                        tapResponse({
                            next: (card) => patchState(store, { selectedCard: card, loading: false }),
                            error: (error: any) =>
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to load card details',
                                }),
                        })
                    )
                )
            )
        ),

        requestCard: rxMethod<{ request: CardRequestRequest; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ request, onSuccess }) =>
                    cardApi.requestCard(request).pipe(
                        tapResponse({
                            next: (card) => {
                                patchState(store, (state) => ({
                                    cards: [card, ...state.cards],
                                    loading: false,
                                }));
                                notificationService.success('Card requested successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to request card',
                                });
                                notificationService.error(error?.error?.message || 'Failed to request card');
                            }
                        })
                    )
                )
            )
        ),

        activateCard: rxMethod<{ id: number; request: ActivateCardRequest; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, request, onSuccess }) =>
                    cardApi.activateCard(id, request).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) =>
                                        c.id === id ? { ...c, status: 'ACTIVE' } as Card : c
                                    ),
                                    selectedCard: state.selectedCard
                                        ? { ...state.selectedCard, status: 'ACTIVE' } as Card
                                        : null,
                                    loading: false,
                                }));
                                notificationService.success('Card activated successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to activate card',
                                });
                                notificationService.error(error?.error?.message || 'Failed to activate card');
                            }
                        })
                    )
                )
            )
        ),

        loadTransactions: rxMethod<{ id: number; page?: number; size?: number }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, page = 0, size = 20 }) =>
                    cardApi.getTransactions(id, undefined, undefined, page, size).pipe(
                        tapResponse({
                            next: (response) =>
                                patchState(store, {
                                    transactions: response.content,
                                    loading: false,
                                }),
                            error: (error: any) =>
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to load transactions',
                                }),
                        })
                    )
                )
            )
        ),

        blockCard: rxMethod<{ id: number; reason: string; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, reason, onSuccess }) =>
                    cardApi.blockCard(id, reason).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) => (c.id === id ? { ...c, status: 'BLOCKED' } as Card : c)),
                                    selectedCard: state.selectedCard ? { ...state.selectedCard, status: 'BLOCKED' } as Card : null,
                                    loading: false,
                                }));
                                notificationService.success('Card blocked successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to block card',
                                });
                                notificationService.error(error?.error?.message || 'Failed to block card');
                            }
                        })
                    )
                )
            )
        ),

        unblockCard: rxMethod<{ id: number; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, onSuccess }) =>
                    cardApi.unblockCard(id).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) => (c.id === id ? { ...c, status: 'ACTIVE' } as Card : c)),
                                    selectedCard: state.selectedCard ? { ...state.selectedCard, status: 'ACTIVE' } as Card : null,
                                    loading: false,
                                }));
                                notificationService.success('Card unblocked successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to unblock card',
                                });
                                notificationService.error(error?.error?.message || 'Failed to unblock card');
                            }
                        })
                    )
                )
            )
        ),

        toggleContactless: rxMethod<{ id: number; enabled: boolean }>(
            pipe(
                switchMap(({ id, enabled }) =>
                    cardApi.toggleContactless(id, enabled).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) => (c.id === id ? { ...c, contactlessEnabled: enabled } as Card : c)),
                                    selectedCard: state.selectedCard ? { ...state.selectedCard, contactlessEnabled: enabled } as Card : null,
                                }));
                            },
                            error: (error: any) => notificationService.error('Failed to toggle contactless'),
                        })
                    )
                )
            )
        ),

        toggleOnline: rxMethod<{ id: number; enabled: boolean }>(
            pipe(
                switchMap(({ id, enabled }) =>
                    cardApi.toggleOnline(id, enabled).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) => (c.id === id ? { ...c, onlineEnabled: enabled } as Card : c)),
                                    selectedCard: state.selectedCard ? { ...state.selectedCard, onlineEnabled: enabled } as Card : null,
                                }));
                            },
                            error: (error: any) => notificationService.error('Failed to toggle online transactions'),
                        })
                    )
                )
            )
        ),

        toggleInternational: rxMethod<{ id: number; enabled: boolean }>(
            pipe(
                switchMap(({ id, enabled }) =>
                    cardApi.toggleInternational(id, enabled).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, (state) => ({
                                    cards: state.cards.map((c) => (c.id === id ? { ...c, internationalEnabled: enabled } as Card : c)),
                                    selectedCard: state.selectedCard ? { ...state.selectedCard, internationalEnabled: enabled } as Card : null,
                                }));
                            },
                            error: (error: any) => notificationService.error('Failed to toggle international use'),
                        })
                    )
                )
            )
        ),

        changePin: rxMethod<{ id: number; request: ChangePinRequest; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, request, onSuccess }) =>
                    cardApi.changePin(id, request).pipe(
                        tapResponse({
                            next: () => {
                                patchState(store, { loading: false });
                                notificationService.success('PIN changed successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to change PIN',
                                });
                                notificationService.error(error?.error?.message || 'Failed to change PIN');
                            }
                        })
                    )
                )
            )
        ),

        loadLimits: rxMethod<{ id: number }>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(({ id }) =>
                    cardApi.getLimits(id).pipe(
                        tapResponse({
                            next: (limits) => patchState(store, { limits, loading: false }),
                            error: (error: any) =>
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to load limits',
                                }),
                        })
                    )
                )
            )
        ),

        setLimit: rxMethod<{ id: number; request: SetCardLimitsRequest; onSuccess?: () => void }>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(({ id, request, onSuccess }) =>
                    cardApi.setLimits(id, request).pipe(
                        tapResponse({
                            next: (limit) => {
                                patchState(store, { loading: false });
                                notificationService.success('Limits updated successfully');
                                onSuccess?.();
                            },
                            error: (error: any) => {
                                patchState(store, {
                                    loading: false,
                                    error: error?.error?.message || 'Failed to set limit',
                                });
                                notificationService.error(error?.error?.message || 'Failed to set limit');
                            }
                        })
                    )
                )
            )
        ),
    }))
);
