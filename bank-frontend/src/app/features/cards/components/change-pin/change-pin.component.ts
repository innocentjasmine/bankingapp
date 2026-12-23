import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardStore } from '../../store/card.store';

@Component({
  selector: 'app-change-pin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './change-pin.component.html',
  styleUrl: './change-pin.component.css'
})
export class ChangePinComponent {
  @Input({ required: true }) cardId!: number;
  @Output() close = new EventEmitter<void>();

  protected fb = inject(FormBuilder);
  protected cardStore = inject(CardStore);

  readonly pinForm = this.fb.group({
    currentPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
    newPin: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
    confirmPin: ['', [Validators.required]]
  });

  get currentPinErrors() { return this.pinForm.get('currentPin')?.errors; }
  get newPinErrors() { return this.pinForm.get('newPin')?.errors; }
  get confirmPinErrors() { return this.pinForm.get('confirmPin')?.errors; }

  onSubmit() {
    if (this.pinForm.invalid) return;

    const { currentPin, newPin, confirmPin } = this.pinForm.getRawValue();

    if (newPin !== confirmPin) {
      this.pinForm.get('confirmPin')?.setErrors({ mismatch: true });
      return;
    }

    if (currentPin && newPin && confirmPin) {
      this.cardStore.changePin({
        id: this.cardId,
        request: { currentPin, newPin, confirmPin },
        onSuccess: () => this.close.emit()
      });
    }
  }

  onCancel() {
    this.close.emit();
  }
}
