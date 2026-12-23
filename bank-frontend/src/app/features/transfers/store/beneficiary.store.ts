import { inject } from '@angular/core';
import {
    patchState,
    signalStore,
    withMethods,
    withState,
} from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap } from 'rxjs';
import { tapResponse } from '@ngrx/operators';
import { BeneficiaryApiService } from '../services/beneficiary-api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Beneficiary, BeneficiaryRequest } from '../../../core/models/beneficiary.model';

interface BeneficiaryState {
    beneficiaries: Beneficiary[];
    isLoading: boolean;
    error: string | null;
}

const initialState: BeneficiaryState = {
    beneficiaries: [],
    isLoading: false,
    error: null,
};

export const BeneficiaryStore = signalStore(
    { providedIn: 'root' },
    withState(initialState),
    withMethods(
        (
            store,
            beneficiaryApi = inject(BeneficiaryApiService),
            notificationService = inject(NotificationService)
        ) => ({
            loadBeneficiaries: rxMethod<void>(
                pipe(
                    tap(() => patchState(store, { isLoading: true, error: null })),
                    switchMap(() =>
                        beneficiaryApi.getBeneficiaries().pipe(
                            tapResponse({
                                next: (page) => patchState(store, {
                                    beneficiaries: page.content,
                                    isLoading: false,
                                    error: null
                                }),
                                error: (err: any) => {
                                    patchState(store, {
                                        error: err.message || 'Failed to load beneficiaries',
                                        isLoading: false
                                    });
                                },
                            })
                        )
                    )
                )
            ),

            addBeneficiary: rxMethod<BeneficiaryRequest>(
                pipe(
                    tap(() => patchState(store, { isLoading: true })),
                    switchMap((request) =>
                        beneficiaryApi.addBeneficiary(request).pipe(
                            tapResponse({
                                next: (newBeneficiary) => {
                                    patchState(store, (state) => ({
                                        beneficiaries: [newBeneficiary, ...state.beneficiaries],
                                        isLoading: false
                                    }));
                                    notificationService.success('Beneficiary added successfully');
                                },
                                error: (err: any) => {
                                    patchState(store, { error: err.message, isLoading: false });
                                    notificationService.error(err.message || 'Failed to add beneficiary');
                                },
                            })
                        )
                    )
                )
            ),

            deleteBeneficiary: rxMethod<number>(
                pipe(
                    tap(() => patchState(store, { isLoading: true })),
                    switchMap((id) =>
                        beneficiaryApi.deleteBeneficiary(id).pipe(
                            tapResponse({
                                next: () => {
                                    patchState(store, (state) => ({
                                        beneficiaries: state.beneficiaries.filter(b => b.id !== id),
                                        isLoading: false
                                    }));
                                    notificationService.success('Beneficiary removed');
                                },
                                error: (err: any) => {
                                    patchState(store, { error: err.message, isLoading: false });
                                    notificationService.error('Failed to remove beneficiary');
                                },
                            })
                        )
                    )
                )
            ),
        })
    )
);
