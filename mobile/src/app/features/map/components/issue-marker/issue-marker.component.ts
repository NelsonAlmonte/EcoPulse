import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { IonRippleEffect } from '@ionic/angular';
import { Issue } from '@shared/models/issue.model';
import { LucideDynamicIcon, LucideStar } from '@lucide/angular';

@Component({
  selector: 'app-issue-marker',
  templateUrl: './issue-marker.component.html',
  styleUrls: ['./issue-marker.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonRippleEffect, LucideDynamicIcon],
})
export class IssueMarkerComponent {
  issue = input.required<Issue>();
  highlightIcon = LucideStar;
}
