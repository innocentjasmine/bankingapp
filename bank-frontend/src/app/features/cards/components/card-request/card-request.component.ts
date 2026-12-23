import { Component, OnInit, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CardStore } from '../../store/card.store';
import { AccountStore } from '../../../accounts/store/account.store';
import { CardType, CardRequestRequest } from '../../../../core/models/card.model';
import { NotificationService } from '@core/services/notification.service';

@Component({
    selector: 'app-card-request',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink],
    templateUrl: './card-request.component.html',
    styleUrl: './card-request.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardRequestComponent implements OnInit {
    private fb = inject(FormBuilder);
    private router = inject(Router);
    protected cardStore = inject(CardStore);
    protected accountStore = inject(AccountStore);
    private notificationService = inject(NotificationService);

    cardTypes: CardType[] = ['DEBIT', 'CREDIT', 'PREPAID'];
    isSubmitting = signal(false);

    requestForm = this.fb.group({
        accountId: ['', Validators.required],
        cardType: ['DEBIT', Validators.required]
    });

    ngOnInit() {
        // Load accounts if not already loaded
        if (this.accountStore.accounts().length === 0) {
            this.accountStore.loadAllAccounts();
        }
    }

    onSubmit() {
        if (this.requestForm.valid && !this.isSubmitting()) {
            this.isSubmitting.set(true);
            const formValue = this.requestForm.value;

            const request: CardRequestRequest = {
                accountId: Number(formValue.accountId),
                cardType: formValue.cardType as CardType
            };

            this.cardStore.requestCard({
                request,
                onSuccess: () => {
                    this.notificationService.success('Card requested successfully!');
                    this.router.navigate(['/cards']);
                }
            });
        } else {
            this.requestForm.markAllAsTouched();
        }
    }
}
