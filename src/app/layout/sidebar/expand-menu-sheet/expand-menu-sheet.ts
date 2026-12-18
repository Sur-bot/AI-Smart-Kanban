import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BITRIX_SIDEBAR_MENU, MenuItem } from '@core/config/menu.config';
import { ProjectSwitcherComponent } from '@layout/sidebar/project-switcher/project-switcher';
import { CollaborationComponent } from '@layout/sidebar/collaboration/collaboration';

@Component({
  selector: 'app-expand-menu-sheet',
  templateUrl: './expand-menu-sheet.html',
  styleUrls: ['./expand-menu-sheet.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    RouterLink,
    TranslatePipe,
    ProjectSwitcherComponent,
    CollaborationComponent,
  ],
})
export class ExpandMenuSheetComponent {
  private readonly bottomSheetRef = inject(MatBottomSheetRef<ExpandMenuSheetComponent>);
  private readonly router = inject(Router);

  readonly menuItems: MenuItem[] = BITRIX_SIDEBAR_MENU.filter(
    (item) => item.id === 'collaboration'
  );

  expandedMenuIds = new Set<string>(['collaboration']);

  private startY = 0;
  private currentY = 0;

  onTouchStart(event: TouchEvent): void {
    this.startY = event.touches[0].clientY;
  }

  onTouchMove(event: TouchEvent): void {
    this.currentY = event.touches[0].clientY;
  }

  onTouchEnd(): void {
    const deltaY = this.currentY - this.startY;
    if (deltaY > 50) {
      this.close();
    }
    this.startY = 0;
    this.currentY = 0;
  }

  toggleSubMenu(item: MenuItem, event: Event): void {
    if (item.children && item.children.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      if (this.expandedMenuIds.has(item.id)) {
        this.expandedMenuIds.delete(item.id);
      } else {
        this.expandedMenuIds.add(item.id);
      }
    }
  }

  isMenuExpanded(itemId: string): boolean {
    return this.expandedMenuIds.has(itemId);
  }

  onMenuClick(item: MenuItem, event: Event): void {
    if (item.children) {
      this.toggleSubMenu(item, event);
    } else {
      if (!item.route) {
        event.preventDefault();
      }
      this.close();
    }
  }

  navigateToStorage(): void {
    this.close();
    this.router.navigate(['/image-storage']);
  }

  close(event?: MouseEvent): void {
    if (event) {
      event.preventDefault();
    }
    this.bottomSheetRef.dismiss();
  }
}
