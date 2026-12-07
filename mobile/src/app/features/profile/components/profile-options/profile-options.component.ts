import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { OfflineService } from '@core/services/offline.service';
import { UserService } from '@core/services/user.service';
import { IonRippleEffect, IonBadge } from '@ionic/angular';
import {
  LucideArchive,
  LucideCircleUser,
  LucideFileSearch,
  LucideKeyRound,
  LucideLogOut,
  LucideDynamicIcon,
  LucideStar,
  LucideUserCog,
} from '@lucide/angular';

@Component({
  selector: 'app-profile-options',
  templateUrl: './profile-options.component.html',
  styleUrls: ['./profile-options.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonRippleEffect, LucideDynamicIcon, IonBadge],
})
export class ProfileOptionsComponent {
  router = inject(Router);
  authService = inject(AuthService);
  userService = inject(UserService);
  offlineService = inject(OfflineService);
  userIcon = LucideCircleUser;
  editProfileIcon = LucideUserCog;
  issuesIcon = LucideFileSearch;
  highlightedIcon = LucideStar;
  changePasswordIcon = LucideKeyRound;
  logoutIcon = LucideLogOut;
  savedIssuesIcon = LucideArchive;

  navigate(route: string): void {
    this.router.navigate([route]);
  }

  logout(): void {
    this.userService.resetSignals();
    this.authService.logout();
  }
}
