import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { LucideDynamicIcon, LucideIcon } from '@lucide/angular';

@Component({
  selector: 'app-alert',
  templateUrl: './alert.component.html',
  styleUrls: ['./alert.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [LucideDynamicIcon],
})
export class AlertComponent {
  icon = input<LucideIcon | null>(null);
  title = input<string>();
  content = input<string>();
}
