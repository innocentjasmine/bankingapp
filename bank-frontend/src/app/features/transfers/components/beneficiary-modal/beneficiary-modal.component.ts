import { Component, EventEmitter, Output, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BeneficiaryStore } from '../../store/beneficiary.store';
import { BeneficiaryRequest } from '../../../../core/models/beneficiary.model';

@Component({
    selector: 'app-beneficiary-modal',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './beneficiary-modal.component.html',
    styleUrl: './beneficiary-modal.component.css'
})
export class BeneficiaryModalComponent {
    @Input() isOpen = false;
    @Output() close = new EventEmitter<void>();

    private fb = inject(FormBuilder);
    private beneficiaryStore = inject(BeneficiaryStore);

    beneficiaryForm: FormGroup = this.fb.group({
        name: ['', [Validators.required, Validators.maxLength(100)]],
        accountNumber: ['', [Validators.required, Validators.maxLength(50)]],
        bankName: ['', [Validators.required, Validators.maxLength(100)]],
        nickname: ['', [Validators.maxLength(50)]]
    });

    isLoading = this.beneficiaryStore.isLoading;

    onSubmit() {
        if (this.beneficiaryForm.valid) {
            const request: BeneficiaryRequest = this.beneficiaryForm.value;
            this.beneficiaryStore.addBeneficiary(request);
            this.closeModal();
        }
    }

    closeModal() {
        this.beneficiaryForm.reset();
        this.close.emit();
    }
}
