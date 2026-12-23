import { Component, OnInit, inject, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardStore } from '../../store/card.store';
import { FormsModule } from '@angular/forms';
import { ChangePinComponent } from '../change-pin/change-pin.component';
import { BlockCardComponent } from '../block-card/block-card.component';

@Component({
    selector: 'app-card-detail',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, ChangePinComponent, BlockCardComponent],
    templateUrl: './card-detail.component.html',
    styleUrl: './card-detail.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CardDetailComponent implements OnInit {
    private route = inject(ActivatedRoute);
    protected cardStore = inject(CardStore);

    readonly tabs: ('transactions' | 'limits' | 'settings')[] = ['transactions', 'limits', 'settings'];
    activeTab = signal<'transactions' | 'limits' | 'settings'>('transactions');
    showChangePinModal = signal(false);
    showBlockCardModal = signal(false);

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            const id = Number(params.get('id'));
            if (id) {
                this.cardStore.loadCard(id);
                this.cardStore.loadTransactions({ id });
            }
        });
    }

    getCardGradient(type: string | undefined): string {
        return type === 'CREDIT'
            ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
            : 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)';
    }

    formatCardNumber(number: string | undefined): string {
        if (!number) return '**** **** **** ****';
        return `**** **** **** ${number.slice(-4)}`;
    }

    toggleTab(tab: 'transactions' | 'limits' | 'settings') {
        this.activeTab.set(tab);
        if (tab === 'limits') {
            const card = this.cardStore.selectedCard();
            if (card) {
                this.cardStore.loadLimits({ id: card.id });
            }
        }
    }

    // Actions
    toggleLock() {
        const card = this.cardStore.selectedCard();
        if (!card) return;

        if (card.status === 'BLOCKED') {
            this.cardStore.unblockCard({ id: card.id });
        } else {
            this.openBlockCardModal();
        }
    }

    // Toggles
    updateFeature(feature: 'contactless' | 'online' | 'international', event: Event) {
        const card = this.cardStore.selectedCard();
        if (!card) return;

        const enabled = (event.target as HTMLInputElement).checked;

        switch (feature) {
            case 'contactless':
                this.cardStore.toggleContactless({ id: card.id, enabled });
                break;
            case 'online':
                this.cardStore.toggleOnline({ id: card.id, enabled });
                break;
            case 'international':
                this.cardStore.toggleInternational({ id: card.id, enabled });
                break;
        }
    }

    openChangePinModal() {
        this.showChangePinModal.set(true);
    }

    closeChangePinModal() {
        this.showChangePinModal.set(false);
    }

    openBlockCardModal() {
        this.showBlockCardModal.set(true);
    }

    closeBlockCardModal() {
        this.showBlockCardModal.set(false);
    }
}
