import {
  Component,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonContent,
  IonFooter,
  IonHeader,
  IonLabel,
  IonRippleEffect,
  IonSegment,
  IonSegmentButton,
  IonSegmentContent,
  IonSegmentView,
  IonTextarea,
  IonToolbar,
  ModalController,
  SegmentChangeEventDetail,
} from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { Geolocation } from '@capacitor/geolocation';
import { IssueService } from '@core/services/issue.service';
import { AuthService } from '@core/services/auth.service';
import { CategoryListComponent } from '@features/report/components/category-list/category-list.component';
import { LocationPreviewComponent } from '@features/report/components/location-preview/location-preview.component';
import { BannerComponent } from '@shared/components/banner/banner.component';
import { v4 as uuidv4 } from 'uuid';
import {
  LucideTriangleExclamationPoint,
  LucideArrowLeft,
  LucideArrowRight,
  LucideBan,
  LucideImage,
  LucideDynamicIcon,
  LucideMapPin,
  LucideSave,
  LucideSend,
} from '@lucide/angular';
import { UserService } from '@core/services/user.service';
import { UiService } from '@core/services/ui.service';
import { OfflineService } from '@core/services/offline.service';
import { Issue } from '@shared/models/issue.model';
import { List } from '@shared/models/response.model';
import { dataUrlToFile } from '@shared/utils/file.util';
import { Category } from '@shared/models/category.model';
import { CreateIssueDto } from '@shared/dto/issue.dto';
import { DEFAULT_STATUS } from '@shared/constants/system.constant';

@Component({
  selector: 'app-report-modal',
  templateUrl: './report-modal.component.html',
  styleUrls: ['./report-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    IonContent,
    IonHeader,
    IonToolbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonSegmentView,
    IonSegmentContent,
    IonTextarea,
    IonFooter,
    IonRippleEffect,
    CategoryListComponent,
    LocationPreviewComponent,
    BannerComponent,
    FormsModule,
    LucideDynamicIcon,
  ],
})
export class ReportModalComponent {
  issueService = inject(IssueService);
  authService = inject(AuthService);
  userService = inject(UserService);
  uiService = inject(UiService);
  offlineService = inject(OfflineService);
  modalController = inject(ModalController);
  photo = input.required<string>();
  comment: string = '';
  selectedCategory: Category | null = null;
  currentSegment: string = 'photo';
  segments: string[] = ['photo', 'location', 'categories'];
  nextIcon = LucideArrowRight;
  prevIcon = LucideArrowLeft;
  sendIcon = LucideSend;
  saveIcon = LucideSave;
  cancelIcon = LucideBan;
  photoIcon = LucideImage;
  placeIcon = LucideMapPin;
  issueIcon = LucideTriangleExclamationPoint;
  buttonOptions = {
    default: {
      text: 'Enviar',
      isDisabled: false,
    },
    loading: {
      text: 'Enviando...',
      isDisabled: true,
    },
  };

  cancel(): Promise<boolean> {
    return this.modalController.dismiss(null, 'cancel');
  }

  //NOTE: Test
  getRandomCoordinatesInDominicanRepublic(): {
    latitude: number;
    longitude: number;
  } {
    // Algunas regiones terrestres de RD aproximadas (simplificado)
    const landAreas = [
      { minLat: 18.4, maxLat: 19.9, minLng: -71.8, maxLng: -69.9 }, // Norte-centro
      { minLat: 18.0, maxLat: 18.6, minLng: -71.5, maxLng: -70.0 }, // Sur
      { minLat: 18.4, maxLat: 18.7, minLng: -70.0, maxLng: -68.5 }, // Este
    ];

    const area = landAreas[Math.floor(Math.random() * landAreas.length)];

    const latitude = Math.random() * (area.maxLat - area.minLat) + area.minLat;
    const longitude = Math.random() * (area.maxLng - area.minLng) + area.minLng;

    return { latitude, longitude };
  }

  async sendIssue(): Promise<void> {
    await this.uiService.showLoading('Enviando reporte...');

    let issue: CreateIssueDto | undefined;
    let published: Issue;

    try {
      const author = this.authService.user();

      if (!author) throw new Error('Falta la sesión');

      issue = await this.buildIssue(author.id);

      const formData = new FormData();
      formData.append(
        'photo',
        dataUrlToFile(issue.photo, `issue-${uuidv4()}.jpg`)
      );

      const uploaded = await firstValueFrom(
        this.issueService.uploadPhoto(formData)
      );
      published = await firstValueFrom(
        this.issueService.createIssue({ ...issue, photo: uploaded.fullPath })
      );
    } catch {
      await this.uiService.hideLoading();

      if (issue) {
        await this.saveOfflineIssue(issue);
      } else {
        await this.uiService.showToast(
          'No se pudo preparar el reporte. Comprueba tu sesión y ubicación.'
        );
      }
      return;
    }

    await this.uiService.hideLoading();
    await this.modalController.dismiss(published, 'confirm');

    this.userService.issueList.update((current) =>
      this.updateUserIssues(current, published)
    );
    await this.uiService.showToast(
      'Tu reporte se ha enviado correctamente.',
      'take-picture-button'
    );
  }

  async saveOfflineIssue(prepared?: CreateIssueDto): Promise<void> {
    await this.uiService.showLoading('Guardando reporte...');

    const user = this.userService.user() ?? this.authService.cachedProfile();
    if (
      !user ||
      (this.authService.user() && this.authService.user()?.id !== user.id)
    ) {
      await this.uiService.hideLoading();
      await this.uiService.showToast(
        'Falta el perfil local para guardar el reporte.'
      );

      return;
    }

    try {
      const issue = prepared ?? (await this.buildIssue(user.id));

      if (issue.user !== user.id) throw new Error('El autor cambió');

      const offlineIssue: Issue = {
        id: uuidv4(),
        photo: issue.photo,
        status: issue.status,
        latitude: issue.latitude,
        longitude: issue.longitude,
        comment: issue.comment,
        categoryId: issue.category,
        userId: user.id,
        category: this.selectedCategory!,
        createdAt: new Date().toISOString(),
        user,
        highlights: 0,
        hasCurrentUserHighlight: false,
      };

      this.offlineService.saveOfflineIssue(offlineIssue);

      await this.modalController.dismiss(offlineIssue, 'confirm');
    } catch {
      await this.uiService.showToast(
        'No se pudo guardar el reporte. Comprueba la ubicación y el espacio disponible.'
      );

      return;
    } finally {
      await this.uiService.hideLoading();
    }

    await this.uiService.showToast(
      'Reporte guardado correctamente. Podrás enviarlo cuando tengas conexión a Internet.',
      'take-picture-button'
    );
  }

  async buildIssue(userId: string): Promise<CreateIssueDto> {
    const coordinates = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
    });
    // const { latitude, longitude } =
    //   this.getRandomCoordinatesInDominicanRepublic();
    const issue: CreateIssueDto = {
      photo: this.photo().toString(),
      status: DEFAULT_STATUS,
      // latitude: latitude,
      // longitude: longitude,
      latitude: coordinates.coords.latitude,
      longitude: coordinates.coords.longitude,
      comment: this.comment,
      category: this.selectedCategory!.id,
      user: userId,
    };

    return issue;
  }

  updateUserIssues(currentData: List<Issue[]>, response: Issue) {
    const updatedData = [
      response,
      ...(currentData.data!.length >= 3
        ? currentData.data!.slice(0, -1) ?? []
        : currentData.data!),
    ];

    return {
      ...currentData,
      data: updatedData,
    };
  }

  next(): void {
    const index = this.segments.indexOf(this.currentSegment);
    if (index < this.segments.length - 1) {
      this.currentSegment = this.segments[index + 1];
    }
  }

  back(): void {
    const index = this.segments.indexOf(this.currentSegment);
    if (index > 0) {
      this.currentSegment = this.segments[index - 1];
    }
  }

  customCounterFormatter(inputLength: number, maxLength: number): string {
    return `${maxLength - inputLength} caracteres restantes`;
  }

  changeCurrentSegment(event: CustomEvent<SegmentChangeEventDetail>): void {
    this.currentSegment = event.detail.value as string;
  }
}
