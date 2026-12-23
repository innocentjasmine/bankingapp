import { Routes } from '@angular/router';

export const PAYMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/payments-dashboard/payments-dashboard.component').then(
        (m) => m.PaymentsDashboardComponent
      ),
    title: 'Payments Dashboard - SecureBank',
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./components/payment-list/payment-list.component').then(
        (m) => m.PaymentListComponent
      ),
    title: 'Payment History - SecureBank',
  },
  {
    path: 'make-payment',
    loadComponent: () =>
      import('./components/make-payment/make-payment.component').then(
        (m) => m.MakePaymentComponent
      ),
    title: 'Make Payment - SecureBank',
  },
  {
    path: 'scheduled',
    loadComponent: () =>
      import('./components/scheduled-payments/scheduled-payments.component').then(
        (m) => m.ScheduledPaymentsComponent
      ),
    title: 'Scheduled Payments - SecureBank',
  },
  {
    path: 'billers',
    loadComponent: () =>
      import('./components/biller-management/biller-management.component').then(
        (m) => m.BillerManagementComponent
      ),
    title: 'Biller Management - SecureBank',
  },
  {
    path: ':id/receipt',
    loadComponent: () =>
      import('./components/payment-receipt/payment-receipt.component').then(
        (m) => m.PaymentReceiptComponent
      ),
    title: 'Payment Receipt - SecureBank',
  },
];
