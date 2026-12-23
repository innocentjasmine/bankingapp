import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardStore } from '../../store/card.store';

@Component({
    selector: 'app-card-list',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './card-list.component.html',
    styleUrl: './card-list.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardListComponent implements OnInit {
    protected readonly cardStore = inject(CardStore);

    ngOnInit() {
        this.cardStore.loadCards({});
    }

    getCardGradient(type: string): string {
        return type === 'CREDIT'
            ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' // Dark / Black for Credit
            : 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)'; // Blue for Debit
    }

    formatCardNumber(number: string): string {
        return `**** **** **** ${number.slice(-4)}`;
    }

    isExpired(expiry: string): boolean {
        const [month, year] = expiry.split('/').map(Number);
        const now = new Date();
        const expiryDate = new Date(2000 + year, month - 1); // Assuming 2-digit year
        return now > expiryDate;
    }
}
