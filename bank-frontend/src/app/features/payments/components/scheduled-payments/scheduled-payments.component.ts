import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentApiService } from '../../services/payment-api.service';
import { PaymentResponse, RecurringPaymentResponse } from '@core/models';

type ScheduledTab = 'scheduled' | 'recurring';

@Component({
  selector: 'app-scheduled-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './scheduled-payments.component.html',
  styleUrl: './scheduled-payments.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduledPaymentsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly paymentApi = inject(PaymentApiService);

  selectedTab = signal<ScheduledTab>('scheduled');

  scheduledForm!: FormGroup;
  recurringForm!: FormGroup;

  // Placeholder data - will be replaced by API calls
  scheduledPayments = signal<PaymentResponse[]>([]);
  recurringPayments = signal<RecurringPaymentResponse[]>([]);

  ngOnInit(): void {
    this.scheduledForm = this.fb.group({
      payeeAccount: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      scheduledDate: ['', Validators.required],
      description: [''],
    });

    this.recurringForm = this.fb.group({
      payeeAccount: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(1)]],
      frequency: ['MONTHLY', Validators.required],
      startDate: ['', Validators.required],
    });

    this.loadData();
  }

  loadData(): void {
    // TODO: Replace with actual API calls
    // Example: this.paymentApi.getScheduledPayments(...).subscribe(data => this.scheduledPayments.set(data.content));
    // Example: this.paymentApi.getRecurringPayments(...).subscribe(data => this.recurringPayments.set(data.content));
  }

  selectTab(tab: ScheduledTab): void {
    this.selectedTab.set(tab);
  }

  onSchedulePayment(): void {
    if (this.scheduledForm.valid) {
      console.log('Scheduling new payment:', this.scheduledForm.value);
      // TODO: Call payment API service
    }
  }

  onCreateRecurringPayment(): void {
    if (this.recurringForm.valid) {
      console.log('Creating new recurring payment:', this.recurringForm.value);
      // TODO: Call payment API service
    }
  }

  onCancelPayment(id: number): void {
    console.log('Cancelling payment:', id);
    // TODO: Call payment API service
  }

  onCancelRecurringPayment(id: number): void {
    console.log('Cancelling recurring payment:', id);
    // TODO: Call payment API service
  }
}
