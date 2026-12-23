import { Routes } from '@angular/router';

export const CARD_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () =>
            import('./components/card-list/card-list.component').then(
                (m) => m.CardListComponent
            ),
        title: 'My Cards - SecureBank',
    },
    {
        path: 'request',
        loadComponent: () =>
            import('./components/card-request/card-request.component').then(
                (m) => m.CardRequestComponent
            ),
        title: 'Request New Card - SecureBank',
    },
    {
        path: ':id',
        loadComponent: () =>
            import('./components/card-detail/card-detail.component').then(
                (m) => m.CardDetailComponent
            ),
        title: 'Card Details - SecureBank',
    },
];
