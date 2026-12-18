import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { LangPopupComponent } from './lang-popup/lang-popup';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ThemeModalComponent } from '@shared/components/theme-modal/theme-modal';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, TranslatePipe, LangPopupComponent, MatDialogModule],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class FooterComponent {
  constructor(private dialog: MatDialog) {}

  openThemeModal(event: Event): void {
    event.preventDefault();
    this.dialog.open(ThemeModalComponent, {
      width: '760px',
      maxWidth: '95vw',
      panelClass: 'custom-theme-dialog',
      backdropClass: 'custom-theme-backdrop',
    });
  }
}
