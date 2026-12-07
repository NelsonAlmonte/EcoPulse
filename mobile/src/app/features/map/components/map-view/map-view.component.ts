import {
  AfterViewInit,
  Component,
  createComponent,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  Injector,
  OnInit,
  Renderer2,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import { Issue } from '@shared/models/issue.model';
import {
  IonProgressBar,
  IonRippleEffect,
  ModalController,
  ToastController,
} from '@ionic/angular';
import { IssueDetailComponent } from '@features/report/components/issue-detail/issue-detail.component';
import { IssueMarkerComponent } from '@features/map/components/issue-marker/issue-marker.component';
import { IssueService } from '@core/services/issue.service';
import { AuthService } from '@core/services/auth.service';
import { importLibrary } from '@googlemaps/js-api-loader';
import { MapService } from '@core/services/map.service';
import { UiService } from '@core/services/ui.service';
import { LocationService } from '@core/services/location.service';
import { Bounds } from '@shared/models/user.model';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertComponent } from '@shared/components/alert/alert.component';
import { LucideMapPinOff } from '@lucide/angular';

@Component({
  selector: 'app-map-view',
  templateUrl: './map-view.component.html',
  styleUrls: ['./map-view.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonProgressBar, IonRippleEffect, AlertComponent],
})
export class MapViewComponent implements AfterViewInit, OnInit {
  injector = inject(Injector);
  environmentInjector = inject(EnvironmentInjector);
  mapService = inject(MapService);
  modalController = inject(ModalController);
  toastController = inject(ToastController);
  issueService = inject(IssueService);
  authService = inject(AuthService);
  uiService = inject(UiService);
  locationService = inject(LocationService);
  renderer = inject(Renderer2);
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);
  @ViewChild('map') mapRef!: ElementRef<Element>;
  map!: google.maps.Map;
  markers = new Map<google.maps.marker.AdvancedMarkerElement, Issue>();
  isLoading = signal(false);
  emptyIcon = LucideMapPinOff;

  constructor() {
    effect(() => {
      this.issueService.order();
      this.issueService.filter();

      const bounds = this.mapService.bounds();

      if (!bounds) return;

      this.fetchIssues(bounds);
    });
  }

  async ngOnInit(): Promise<void> {
    await this.locationService.initialize();
  }

  async ngAfterViewInit(): Promise<void> {
    if (!this.uiService.hasConnection()) return;

    await this.initMap();

    this.activatedRoute.queryParamMap.subscribe(async (params) => {
      const lat = params.get('lat');
      const lng = params.get('lng');

      if (!lat || !lng) return;

      this.map.setCenter({
        lat: Number(lat),
        lng: Number(lng),
      });

      this.map.setZoom(17);

      await this.router.navigate([], {
        queryParams: {},
        replaceUrl: true,
      });
    });
  }

  async initMap(): Promise<void> {
    const mapElement = this.mapRef.nativeElement as google.maps.MapElement;

    const position = await this.locationService.getCurrentPosition();

    if (!position) {
      await this.uiService.showToast('No se pudo obtener tu ubicación.');

      return;
    }

    const options = {
      mapId: 'explore-map',
      center: {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      },
      zoom: 10,
      streetViewControl: false,
      mapTypeControl: false,
      fullscreenControl: false,
      cameraControl: false,
      clickableIcons: false,
    } as google.maps.MapOptions;

    this.map = await this.mapService.createMap(mapElement, options);

    this.map.addListener('bounds_changed', () => this.isLoading.set(true));

    this.map.addListener('idle', async () => {
      await this.getBounds(this.map);
    });

    this.addMarkers();
  }

  fetchIssues(bounds: Bounds): void {
    if (!bounds) return;
    if (!this.uiService.hasConnection()) return;

    this.issueService.isLoading.set(true);
    this.isLoading.set(true);

    this.issueService.getIssuesByBounds(bounds).subscribe({
      next: (response) => {
        this.issueService.issueList.set(response);
      },
      error: async () => {
        this.issueService.isLoading.set(false);
        this.isLoading.set(false);

        await this.uiService.showToast(
          'Ocurrió un error al obtener los reportes.',
          'dynamic-issues-modal-button'
        );
      },
      complete: () => {
        this.issueService.isLoading.set(false);
        this.isLoading.set(false);
      },
    });
  }

  async addMarkers(): Promise<void> {
    effect(
      async () => {
        const issues = this.issueService.issueList().data;

        if (!issues.length) return;

        if (this.markers.size > 0) {
          this.removeMarkers();
        }

        const { AdvancedMarkerElement } = await importLibrary('marker');

        for (const issue of issues) {
          const container = this.renderer.createElement('div');
          const component = createComponent(IssueMarkerComponent, {
            hostElement: container,
            environmentInjector: this.environmentInjector,
          });

          component.setInput('issue', issue);
          component.changeDetectorRef.detectChanges();

          const marker = new AdvancedMarkerElement({
            map: this.map,
            position: {
              lat: issue.latitude,
              lng: issue.longitude,
            },
            gmpClickable: true,
            content: container,
          });

          this.markers.set(marker, issue);

          marker.addEventListener('gmp-click', async () => {
            await this.viewIssueDetail(this.markers.get(marker));
          });
        }
      },
      { injector: this.injector }
    );
  }

  async viewIssueDetail(issue?: Issue): Promise<void> {
    if (!issue) {
      await this.uiService.showToast(
        'Ocurrio un error al ver este reporte, intentelo de nuevo mas tarde.'
      );
      return;
    }

    const userId = this.authService.user()!.id;
    const modal = await this.modalController.create({
      component: IssueDetailComponent,
      cssClass: 'issue-detail-modal',
      initialBreakpoint: this.getBreakpoint(issue?.comment),
      componentProps: {
        issue: {},
      },
      backdropDismiss: true,
      focusTrap: false,
      handleBehavior: 'none',
    });

    await modal.present();

    modal.onDidDismiss().then(() => this.issueService.issue.set(null));

    this.issueService.getIssue(issue!.id, userId).subscribe({
      next: (response) => {
        this.issueService.issue.set(response);
      },
      error: async () => {
        await this.uiService.showToast('Ocurrio un error al ver este reporte.');
      },
    });
  }

  async getBounds(map: google.maps.Map): Promise<void> {
    const bounds = map.getBounds();

    if (!bounds) {
      await this.uiService.showToast(
        'Ocurrio un error al ver este reporte, intentelo de nuevo mas tarde.',
        'dynamic-issues-modal-button'
      );
      return;
    }

    const ne = bounds.getNorthEast();
    const sw = bounds.getSouthWest();

    this.mapService.bounds.update(() => ({
      north: ne.lat(),
      south: sw.lat(),
      east: ne.lng(),
      west: sw.lng(),
    }));
  }

  removeMarkers(): void {
    for (const marker of this.markers.keys()) {
      marker.map = null;
    }
    this.markers.clear();
  }

  getBreakpoint(comment?: string): number {
    const BASE = 0.41;

    if (!comment) return BASE;

    const screenWidth = window.innerWidth;
    const usableWidth = screenWidth - 64;
    const avgCharWidth = 8;
    const charsPerLine = Math.floor(usableWidth / avgCharWidth);
    const lines = Math.ceil(comment.length / charsPerLine);

    return Math.min(BASE + lines * 0.04, 0.75);
  }

  async gotoSettings(): Promise<void> {
    const opened = await this.locationService.openAppSettings();

    if (!opened) {
      await this.uiService.showToast(
        'Ocurrió un error al abrir la configuración.'
      );
    }
  }
}
