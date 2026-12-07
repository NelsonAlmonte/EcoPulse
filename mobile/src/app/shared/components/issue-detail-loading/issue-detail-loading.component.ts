import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideDynamicIcon, LucideUser } from '@lucide/angular';

@Component({
  selector: 'app-issue-detail-loading',
  templateUrl: './issue-detail-loading.component.html',
  styleUrls: ['./issue-detail-loading.component.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [LucideDynamicIcon],
})
export class IssueDetailLoadingComponent {
  userIcon = LucideUser;
}
