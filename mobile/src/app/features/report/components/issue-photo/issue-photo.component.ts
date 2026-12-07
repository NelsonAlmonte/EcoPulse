import {
  Component,
  inject,
  input,
  ChangeDetectionStrategy,
} from '@angular/core';
import { IonRippleEffect, ModalController } from '@ionic/angular';
import { LucideDynamicIcon, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-issue-photo',
  templateUrl: './issue-photo.component.html',
  styleUrls: ['./issue-photo.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [IonRippleEffect, LucideDynamicIcon],
})
export class IssuePhotoComponent {
  photo = input.required<string>();
  modalController = inject(ModalController);
  closeIcon = LucideX;

  close(): Promise<boolean> {
    return this.modalController.dismiss();
  }
}
