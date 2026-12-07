import {
  Component,
  input,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { IonRippleEffect } from '@ionic/angular';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonRippleEffect],
})
export class BannerComponent {
  title = input.required<string>();
  content = input.required<string>();
  isVisible = true;
  isClosing = false;

  hide(): void {
    this.isClosing = true;

    setTimeout(() => {
      this.isVisible = false;
    }, 300);
  }
}
