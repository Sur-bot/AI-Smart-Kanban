import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from '@core/config/menu.config';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { PermissionService } from '@core/services/permission.service';
import { RightBarService } from '@core/services/right-bar.service';
import { TaskStore } from '@core/state/task.store';
import { MatDialog } from '@angular/material/dialog';
import { MemberManagementModalComponent } from '@features/kanban/modals/member-management-modal/member-management-modal';

@Component({
  selector: 'app-collaboration',
  templateUrl: './collaboration.html',
  styleUrls: ['./collaboration.scss'],
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, TranslatePipe],
})
export class CollaborationComponent {
  @Input() children: MenuItem[] = [];
  @Input() isExpanded = true;
  @Input() isOpen = true;

  readonly permissionService = inject(PermissionService);
  readonly taskStore = inject(TaskStore);
  private readonly rightBarService = inject(RightBarService);
  private readonly dialog = inject(MatDialog);

  readonly noticeMessage = signal<string | null>(null);
  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  canShowChild(child: MenuItem): boolean {
    if (!child.requiredPermission) {
      return true;
    }
    if (!this.taskStore.currentProjectId()) {
      return false;
    }
    return this.permissionService.can(child.requiredPermission);
  }

  onChildClick(child: MenuItem, event: Event): void {
    if (child.action === 'open-copilot') {
      event.preventDefault();
      this.rightBarService.openFeature('copilot');
      return;
    }

    if (child.action === 'manage-members') {
      event.preventDefault();
      const currentProjectId = this.taskStore.currentProjectId();
      if (!currentProjectId) {
        this.showNotice('Vui lòng chọn một dự án trước khi quản lý thành viên.');
        return;
      }

      if (!this.permissionService.can('member.invite')) {
        this.showNotice('Bạn không có quyền quản lý thành viên trên dự án này.');
        return;
      }

      this.dialog.open(MemberManagementModalComponent, {
        width: '600px',
        panelClass: 'custom-dialog-container',
        autoFocus: false,
      });
    }
  }

  private showNotice(message: string): void {
    this.noticeMessage.set(message);
    if (this.noticeTimer) {
      clearTimeout(this.noticeTimer);
    }
    this.noticeTimer = setTimeout(() => this.noticeMessage.set(null), 4000);
  }
}
