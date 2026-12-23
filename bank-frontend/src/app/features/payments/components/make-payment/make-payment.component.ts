import { ChangeDetectionStrategy, Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentApiService } from '../../services/payment-api.service';
import { AccountApiService } from '../../../accounts/services/account-api.service';
import { Account, Pageable, SavedBillerResponse } from '../../../../core/models';
import { Subscription } from 'rxjs';

type PaymentTab = 'utility' | 'bill' | 'merchant';

@Component({
  selector: 'app-make-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './make-payment.component.html',
  styleUrl: './make-payment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MakePaymentComponent implements OnInit, OnDestroy {
    private readonly fb = inject(FormBuilder);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly paymentApi = inject(PaymentApiService);
    private readonly accountApi = inject(AccountApiService);

    selectedTab = signal<PaymentTab>('utility');
    isLoading = signal(false);
    error = signal<string | null>(null);
    accounts = signal<Account[]>([]);
    savedBillers = signal<SavedBillerResponse[]>([]);

    paymentForm!: FormGroup;
    private billerSubscription?: Subscription;

    ngOnInit(): void {
        const fromAccountId = this.route.snapshot.queryParamMap.get('fromAccount');

        this.accountApi.getAllAccounts(0, 100).subscribe(response => {
          this.accounts.set(response.content);
        });

        const pageable: Pageable = { page: 0, size: 100 };
        this.paymentApi.getSavedBillers(pageable).subscribe(response => {
          this.savedBillers.set(response.content);
        });

        this.paymentForm = this.fb.group({
            fromAccount: [fromAccountId, Validators.required],
            amount: ['', [Validators.required, Validators.min(1)]],

            // Utility
            providerName: [''],
            utilityType: ['ELECTRICITY'],
            meterNumber: [''],

            // Bill
            savedBiller: [''],
            billerName: [''],
            category: [''],
            accountNumber: [''],
            saveBiller: [false],

            // Merchant
            merchantName: [''],
            merchantId: [''],
        });

        this.billerSubscription = this.paymentForm.get('savedBiller')?.valueChanges.subscribe(billerId => {
            if (billerId) {
                const selectedBiller = this.savedBillers().find(b => b.id === +billerId);
                if (selectedBiller) {
                    this.paymentForm.patchValue({
                        billerName: selectedBiller.billerName,
                        category: selectedBiller.category,
                        accountNumber: selectedBiller.accountNumber
                    });
                }
            }
        });

        this.selectTab('utility');
    }

    ngOnDestroy(): void {
        this.billerSubscription?.unsubscribe();
    }

    get utilityForm(): FormGroup {
        return this.paymentForm;
    }

    get billForm(): FormGroup {
        return this.paymentForm;
    }

    get merchantForm(): FormGroup {
        return this.paymentForm;
    }

    selectTab(tab: PaymentTab): void {
        this.selectedTab.set(tab);
        this.paymentForm.reset({
          fromAccount: this.paymentForm.value.fromAccount,
          amount: '',
          utilityType: 'ELECTRICITY',
          saveBiller: false,
        });

        // Clear all validators
        Object.keys(this.paymentForm.controls).forEach(key => {
          this.paymentForm.get(key)?.clearValidators();
        });

        // Set common validators
        this.paymentForm.get('fromAccount')?.setValidators(Validators.required);
        this.paymentForm.get('amount')?.setValidators([Validators.required, Validators.min(1)]);

        // Set tab-specific validators
        if (tab === 'utility') {
            this.paymentForm.get('providerName')?.setValidators(Validators.required);
            this.paymentForm.get('utilityType')?.setValidators(Validators.required);
            this.paymentForm.get('meterNumber')?.setValidators(Validators.required);
        } else if (tab === 'bill') {
            this.paymentForm.get('billerName')?.setValidators(Validators.required);
            this.paymentForm.get('category')?.setValidators(Validators.required);
            this.paymentForm.get('accountNumber')?.setValidators(Validators.required);
        } else if (tab === 'merchant') {
            this.paymentForm.get('merchantName')?.setValidators(Validators.required);
            this.paymentForm.get('merchantId')?.setValidators(Validators.required);
        }

        // Update validity for all controls
        Object.keys(this.paymentForm.controls).forEach(key => {
            this.paymentForm.get(key)?.updateValueAndValidity();
        });
    }

    onUtilitySubmit(): void {
        this.onSubmit();
    }

    onBillSubmit(): void {
        this.onSubmit();
    }

    onMerchantSubmit(): void {
        this.onSubmit();
    }

    onBillerSelected(event: Event): void {
        // Logic is handled by valueChanges subscription
    }

    onSubmit(): void {
        if (this.paymentForm.invalid) {
            return;
        }

        this.isLoading.set(true);
        this.error.set(null);

        const tab = this.selectedTab();
        const formValue = this.paymentForm.value;
        const accountId = formValue.fromAccount;
        let request;

        if (tab === 'utility') {
            const utilityRequest = {
                accountId,
                amount: formValue.amount,
                providerName: formValue.providerName,
                utilityType: formValue.utilityType,
                meterNumber: formValue.meterNumber
            };
            request = this.paymentApi.payUtility(utilityRequest);
        } else if (tab === 'bill') {
            if (formValue.saveBiller) {
              const saveBillerRequest = {
                billerName: formValue.billerName,
                category: formValue.category,
                accountNumber: formValue.accountNumber,
              };
              this.paymentApi.saveBiller(saveBillerRequest).subscribe();
            }
            const billRequest = {
                accountId,
                amount: formValue.amount,
                billerName: formValue.billerName,
                category: formValue.category,
                accountNumber: formValue.accountNumber
            };
            request = this.paymentApi.payBill(billRequest);
        } else if (tab === 'merchant') {
            const merchantRequest = {
                accountId,
                amount: formValue.amount,
                merchantName: formValue.merchantName,
                merchantId: formValue.merchantId,
                category: formValue.category
            };
            request = this.paymentApi.payMerchant(merchantRequest);
        } else {
            return;
        }

        request.subscribe({
            next: (response) => {
                this.isLoading.set(false);
                this.router.navigate(['/payments', response.id, 'receipt']);
            },
            error: (err) => {
                this.isLoading.set(false);
                this.error.set(err.error?.message || `Failed to make ${tab} payment`);
            }
        });
    }
}
