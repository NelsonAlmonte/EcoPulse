import {
  Component,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { LucideEllipsis, LucideDynamicIcon, LucideUser } from '@lucide/angular';
import { DomSanitizer } from '@angular/platform-browser';
import { RelativeTimePipe } from '@shared/pipes/relative-time.pipe';
import { Issue } from '@shared/models/issue.model';

@Component({
  selector: 'app-issue-card',
  templateUrl: './issue-card.component.html',
  styleUrls: ['./issue-card.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [LucideDynamicIcon, RelativeTimePipe],
})
export class IssueCardComponent {
  issue = input.required<Issue>();
  sanitizer = inject(DomSanitizer);
  optionsIcon = LucideEllipsis;
  userIcon = LucideUser;
}
