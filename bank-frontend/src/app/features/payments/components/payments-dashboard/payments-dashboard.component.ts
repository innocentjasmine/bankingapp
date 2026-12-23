import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payments-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './payments-dashboard.component.html',
  styleUrl: './payments-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentsDashboardComponent {}
