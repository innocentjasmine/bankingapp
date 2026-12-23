import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { NotificationComponent } from '../../../core/components/notification/notification.component';

@Component({
    selector: 'app-main-layout',
    imports: [RouterOutlet, SidebarComponent, HeaderComponent, NotificationComponent],
    templateUrl: './main-layout.component.html',
    styleUrl: './main-layout.component.css',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent { }
