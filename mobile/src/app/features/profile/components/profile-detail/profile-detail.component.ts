import {
  Component,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { User } from '@shared/models/user.model';
import {
  LucideCircleUser,
  LucideFileSearch,
  LucideKeyRound,
  LucideLogOut,
  LucideDynamicIcon,
  LucideStar,
  LucideUserCog,
  LucideUser,
} from '@lucide/angular';
import { ProfileOptionsComponent } from '@features/profile/components/profile-options/profile-options.component';
import { ProfileCountersComponent } from '@features/profile/components/profile-counters/profile-counters.component';
import { ProfileDetailLoadingComponent } from '@shared/components/profile-detail-loading/profile-detail-loading.component';
import { UserService } from '@core/services/user.service';

@Component({
  selector: 'app-profile-detail',
  templateUrl: './profile-detail.component.html',
  styleUrls: ['./profile-detail.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    LucideDynamicIcon,
    ProfileOptionsComponent,
    ProfileCountersComponent,
    ProfileDetailLoadingComponent,
  ],
})
export class ProfileDetailComponent {
  user = input<User | null>();
  userService = inject(UserService);
  userIcon = LucideUser;
  editProfileIcon = LucideUserCog;
  issuesIcon = LucideFileSearch;
  highlightedIcon = LucideStar;
  changePasswordIcon = LucideKeyRound;
  logoutIcon = LucideLogOut;
}
