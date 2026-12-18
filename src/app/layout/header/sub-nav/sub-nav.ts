import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';

export interface NavItem {
  id: string;
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sub-nav',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslatePipe, MatIconModule],
  templateUrl: './sub-nav.html',
  styleUrls: ['./sub-nav.scss'],
})
export class SubNavComponent {
  readonly menuList: NavItem[] = [
    { id: 'tasks', label: 'SUBNAV.TASKS', route: '/kanban', icon: 'check_box' },
    { id: 'projects', label: 'SUBNAV.PROJECTS', route: '/kanban/projects', icon: 'folder_open' },
  ];
}
