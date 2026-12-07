import { Component, inject, ChangeDetectionStrategy } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonRippleEffect,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { OfflineService } from '@core/services/offline.service';
import { OfflineIssueDetailComponent } from '@features/report/components/offline-issue-detail/offline-issue-detail.component';
import { AlertComponent } from '@shared/components/alert/alert.component';
import {
  LucideArrowLeft,
  LucideFolderOpen,
  LucideDynamicIcon,
} from '@lucide/angular';

@Component({
  selector: 'app-offline-issues',
  templateUrl: './offline-issues.page.html',
  styleUrls: ['./offline-issues.page.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonRippleEffect,
    OfflineIssueDetailComponent,
    AlertComponent,
    FormsModule,
    RouterLink,
    LucideDynamicIcon,
  ],
})
export class OfflineIssuesPage {
  offlineService = inject(OfflineService);
  backIcon = LucideArrowLeft;
  emptyIcon = LucideFolderOpen;
}
