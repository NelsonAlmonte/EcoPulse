import { Component, output, ChangeDetectionStrategy } from '@angular/core';
import { IonRippleEffect } from '@ionic/angular';
import { Status } from '@shared/constants/system.constant';
import {
  LucideCircle,
  LucideCircleCheck,
  LucideCircleDot,
  LucideCircleEllipsis,
  LucideCircleX,
  LucideDynamicIcon,
} from '@lucide/angular';

@Component({
  selector: 'app-status-filter',
  templateUrl: './status-filter.component.html',
  styleUrls: ['./status-filter.component.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonRippleEffect, LucideDynamicIcon],
})
export class StatusFilterComponent {
  filterSelected = output<Status>();
  selectedFilter: Status = 'TODO';
  filters = [
    {
      value: 'TODO',
      label: 'Todos',
      icon: LucideCircle,
    },
    {
      value: 'PENDIENTE',
      label: 'Pendientes',
      icon: LucideCircleDot,
    },
    {
      value: 'EN_PROCESO',
      label: 'En proceso',
      icon: LucideCircleEllipsis,
    },
    {
      value: 'RESUELTO',
      label: 'Resueltos',
      icon: LucideCircleCheck,
    },
    {
      value: 'DESCARTADO',
      label: 'Descartados',
      icon: LucideCircleX,
    },
  ] as const;

  selectFilter(filter: Status): void {
    this.selectedFilter = filter;
    this.filterSelected.emit(filter);
  }
}
