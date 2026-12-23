import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CardStore } from '../../store/card.store';

@Component({
    selector: 'app-block-card',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './block-card.component.html',
    styles: []
})
export class BlockCardComponent {
    cardId = input.required<number>();
    close = output<void>();

    protected readonly cardStore = inject(CardStore);
    private readonly fb = inject(FormBuilder);

    protected readonly blockForm = this.fb.group({
        reason: ['Lost', [Validators.required]]
    });

    onCancel() {
        this.close.emit();
    }

    onSubmit() {
        if (this.blockForm.valid) {
            const { reason } = this.blockForm.value;
            this.cardStore.blockCard({
                id: this.cardId(),
                reason: reason!,
                onSuccess: () => {
                    this.close.emit();
                }
            });
        }
    }
}
