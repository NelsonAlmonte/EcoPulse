import {
  Component,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { IonRippleEffect } from '@ionic/angular';
import { LucideBell, LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-notification-button',
  templateUrl: './notification-button.component.html',
  styleUrls: ['./notification-button.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterModule, IonRippleEffect, LucideDynamicIcon],
})
export class NotificationButtonComponent {
  from = input.required<string>();
  notificationService = inject(NotificationService);
  notificationIcon = LucideBell;

  get hasNewNotification() {
    const hasNewNotification = localStorage.getItem('hasNewNotification');

    if (!hasNewNotification) return false;

    return true;
  }
}
