import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  IonButtons,
} from '@ionic/angular';
import { ProfileDetailComponent } from '@features/profile/components/profile-detail/profile-detail.component';
import { NotificationButtonComponent } from '@shared/components/notification-button/notification-button.component';
import { AuthService } from '@core/services/auth.service';
import { UserService } from '@core/services/user.service';
import { UiService } from '@core/services/ui.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    IonRefresherContent,
    IonButtons,
    FormsModule,
    RouterModule,
    ProfileDetailComponent,
    NotificationButtonComponent,
  ],
})
export class ProfilePage {
  router = inject(Router);
  authService = inject(AuthService);
  userService = inject(UserService);
  uiService = inject(UiService);

  ionViewWillEnter(): void {
    if (this.uiService.hasConnection()) {
      this.getUserProfile();
    }
  }

  refreshUserData(event: RefresherCustomEvent): void {
    this.getUserProfile();

    setTimeout(() => {
      event.target.complete();
    }, 1500);
  }

  getUserProfile(): void {
    const userId = this.authService.user()!.id;

    this.userService.isLoading.set(true);

    this.userService.loadProfile(userId).subscribe({
      error: async () => {
        await this.uiService.showToast(
          'Ocurrió un error al obtener tus datos.'
        );
      },
      complete: () => this.userService.isLoading.set(false),
    });
  }
}
