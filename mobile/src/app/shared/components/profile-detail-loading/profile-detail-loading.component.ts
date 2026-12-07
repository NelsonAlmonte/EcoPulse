import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideDynamicIcon, LucideUser } from '@lucide/angular';

@Component({
  selector: 'app-profile-detail-loading',
  templateUrl: './profile-detail-loading.component.html',
  styleUrls: ['./profile-detail-loading.component.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [LucideDynamicIcon],
})
export class ProfileDetailLoadingComponent {
  userIcon = LucideUser;
}
