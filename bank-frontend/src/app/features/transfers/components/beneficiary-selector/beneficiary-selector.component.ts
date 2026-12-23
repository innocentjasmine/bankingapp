import { Component, EventEmitter, Output, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BeneficiaryStore } from '../../store/beneficiary.store';
import { Beneficiary } from '../../../../core/models/beneficiary.model';
import { BeneficiaryModalComponent } from '../beneficiary-modal/beneficiary-modal.component';

@Component({
    selector: 'app-beneficiary-selector',
    standalone: true,
    imports: [CommonModule, BeneficiaryModalComponent],
    templateUrl: './beneficiary-selector.component.html',
    styleUrl: './beneficiary-selector.component.css'
})
export class BeneficiarySelectorComponent implements OnInit {
    @Output() beneficiarySelected = new EventEmitter<Beneficiary>();

    private beneficiaryStore = inject(BeneficiaryStore);

    beneficiaries = this.beneficiaryStore.beneficiaries;
    isLoading = this.beneficiaryStore.isLoading;
    isModalOpen = signal(false);

    ngOnInit() {
        this.beneficiaryStore.loadBeneficiaries();
    }

    onSelect(event: Event) {
        const selectElement = event.target as HTMLSelectElement;
        const id = Number(selectElement.value);
        const selected = this.beneficiaries().find(b => b.id === id);
        if (selected) {
            this.beneficiarySelected.emit(selected);
        }
    }

    openModal() {
        this.isModalOpen.set(true);
    }

    closeModal() {
        this.isModalOpen.set(false);
    }
}
