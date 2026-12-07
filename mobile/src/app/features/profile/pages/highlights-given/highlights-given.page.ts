import {
  Component,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  InfiniteScrollCustomEvent,
  IonButtons,
  IonContent,
  IonHeader,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  ToastController,
  IonRippleEffect,
  IonActionSheet,
} from '@ionic/angular';
import { IssueListComponent } from '@features/report/components/issue-list/issue-list.component';
import { StatusFilterComponent } from '@features/report/components/status-filter/status-filter.component';
import { UserService } from '@core/services/user.service';
import { AuthService } from '@core/services/auth.service';
import {
  LucideArrowLeft,
  LucideArrowUpDown,
  LucideDynamicIcon,
} from '@lucide/angular';
import { UiService } from '@core/services/ui.service';
import { OverlayEventDetail } from '@ionic/core';
import { Status } from '@shared/constants/system.constant';
import { List } from '@shared/models/response.model';
import { Issue } from '@shared/models/issue.model';

@Component({
  selector: 'app-highlights-given',
  templateUrl: './highlights-given.page.html',
  styleUrls: ['./highlights-given.page.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonRefresher,
    IonRefresherContent,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonRippleEffect,
    IonActionSheet,
    FormsModule,
    IssueListComponent,
    StatusFilterComponent,
    LucideDynamicIcon,
    RouterLink,
  ],
})
export class HighlightsGivenPage {
  userService = inject(UserService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  toastController = inject(ToastController);
  canGetMore = signal(true);
  actionSheetButtons = [
    {
      text: 'Resaltes más recientes',
      data: {
        value: 'createdAt:desc',
      },
    },
    {
      text: 'Resaltes más antiguos',
      data: {
        value: 'createdAt:asc',
      },
    },
  ];
  orderBy = 'createdAt:desc';
  filter: Status = 'TODO';
  backIcon = LucideArrowLeft;
  orderIcon = LucideArrowUpDown;

  private get userId(): string {
    return this.authService.user()!.id;
  }

  private fetchHighlights(options?: {
    page?: number;
    amount?: number;
    orderBy?: string;
    filter?: Status;
    reset?: boolean;
    onSuccess?: (response: List<Issue[]>) => void;
    onComplete?: () => void;
  }): void {
    if (!this.uiService.hasConnection()) return;

    const {
      page = 1,
      amount = 5,
      orderBy = this.orderBy,
      filter = this.filter,
      reset = false,
      onSuccess,
      onComplete,
    } = options ?? {};

    if (reset) {
      this.userService.isLoading.set(true);
      this.canGetMore.set(true);
    }

    this.userService
      .getHighlightsGiven(this.userId, amount, page, orderBy, filter)
      .subscribe({
        next: (response) => {
          if (onSuccess) {
            onSuccess(response);
            return;
          }

          this.userService.issueList.set(response);
        },

        error: async () => {
          await this.uiService.showToast(
            'Ocurrió un error al obtener los reportes.'
          );
        },

        complete: () => {
          this.userService.isLoading.set(false);
          onComplete?.();
        },
      });
  }

  ionViewWillEnter(): void {
    this.fetchHighlights({
      reset: true,
    });
  }

  refreshUserIssues(event: RefresherCustomEvent): void {
    this.fetchHighlights({
      reset: true,

      onComplete: () => {
        event.target.complete();
      },
    });
  }

  getMoreIssues(event: InfiniteScrollCustomEvent): void {
    const nextPage = this.userService.issueList().pagination.page + 1;

    this.fetchHighlights({
      page: nextPage,

      onSuccess: (response) => {
        this.userService.issueList.update((current) => ({
          data: [...current.data, ...response.data],
          pagination: response.pagination,
        }));

        if (!response.data.length) {
          this.canGetMore.set(false);
        }
      },

      onComplete: () => {
        event.target.complete();
      },
    });
  }

  orderIssues(event: CustomEvent<OverlayEventDetail>): void {
    if (!event.detail.data) return;

    this.orderBy = event.detail.data.value;

    this.fetchHighlights({
      reset: true,
    });
  }

  onFilterSelected(filter: Status): void {
    this.filter = filter;

    this.fetchHighlights({
      reset: true,
    });
  }

  ionViewWillLeave(): void {
    this.filter = 'TODO';
    if (!this.uiService.hasConnection()) return;

    this.userService.isLoading.set(true);
    this.canGetMore.set(true);

    this.userService
      .getUserIssues(
        this.userId,
        this.userService.AMOUNT_OF_ISSUES_IN_REPORT_PAGE
      )
      .subscribe({
        next: (response) => {
          this.userService.issueList.set(response);
        },

        error: async () => {
          await this.uiService.showToast(
            'Ocurrió un error al obtener los reportes.'
          );
        },

        complete: () => {
          this.userService.isLoading.set(false);
        },
      });
  }
}
