import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PaymentApiService } from '../../services/payment-api.service';
import { Pageable, SavedBillerResponse } from '@core/models';

@Component({
  selector: 'app-biller-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './biller-management.component.html',
  styleUrl: './biller-management.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillerManagementComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly paymentApi = inject(PaymentApiService);

  billerForm!: FormGroup;
  savedBillers = signal<SavedBillerResponse[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.billerForm = this.fb.group({
      billerName: ['', Validators.required],
      category: ['UTILITY', Validators.required],
      accountNumber: ['', Validators.required],
      nickname: [''],
    });

    this.loadBillers();
  }

  loadBillers(): void {
    this.isLoading.set(true);
    const pageable: Pageable = { page: 0, size: 100, sort: ['nickname,asc'] };
    this.paymentApi.getSavedBillers(pageable).subscribe({
      next: data => {
        this.savedBillers.set(data.content);
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set(err.error?.message || 'Failed to load billers');
        this.isLoading.set(false);
      }
    });
  }

  onSaveBiller(): void {
    if (this.billerForm.valid) {
      this.isLoading.set(true);
      this.error.set(null);
      this.paymentApi.saveBiller(this.billerForm.value).subscribe({
        next: () => {
          this.loadBillers();
          this.billerForm.reset({ category: 'UTILITY', nickname: '' });
          this.isLoading.set(false);
        },
        error: err => {
          this.error.set(err.error?.message || 'Failed to save biller');
          this.isLoading.set(false);
        }
      });
    }
  }

  onDeleteBiller(id: number): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.paymentApi.deleteBiller(id).subscribe({
      next: () => {
        this.loadBillers();
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set(err.error?.message || 'Failed to delete biller');
        this.isLoading.set(false);
      }
    });
  }
}
