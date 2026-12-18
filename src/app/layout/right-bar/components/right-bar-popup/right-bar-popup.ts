import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { CopilotFeatureComponent } from '@features/right-bar-features';
import { RIGHT_BAR_FEATURES, RightBarFeature } from '@core/config/right-bar.config';

@Component({
  selector: 'app-right-bar-popup',
  standalone: true,
  imports: [CommonModule, MatIconModule, CopilotFeatureComponent],
  templateUrl: './right-bar-popup.html',
  styleUrls: ['./right-bar-popup.scss']
})
export class RightBarPopupComponent {
  @Input() activeFeature!: string;
  @Output() close = new EventEmitter<void>();
  @Output() selectFeature = new EventEmitter<string>();

  isClosing = false;

  menuItems: RightBarFeature[] = RIGHT_BAR_FEATURES;

  getFeatureName(): string {
    return this.menuItems.find(m => m.id === this.activeFeature)?.label || 'AI CoPilot';
  }

  onOverlayClick(event: MouseEvent): void {
    if (
      (event.target as HTMLElement).classList.contains('popup-overlay') ||
      (event.target as HTMLElement).classList.contains('overlay-bg') ||
      (event.target as HTMLElement).classList.contains('backdrop-blur-md')
    ) {
      this.triggerClose();
    }
  }

  triggerClose(): void {
    if (this.isClosing) return;
    this.isClosing = true;
    setTimeout(() => {
      this.close.emit();
    }, 350);
  }
}
