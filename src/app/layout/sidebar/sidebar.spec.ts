import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { provideTranslateService } from '@ngx-translate/core';
import { MenuItem } from '@core/config/menu.config';
import { TaskStore } from '@core/state/task.store';
import { RightBarService } from '@core/services/right-bar.service';
import { CollaborationComponent } from './collaboration/collaboration';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockTaskStore: any;
  let rightBarService: RightBarService;

  beforeEach(async () => {
    mockTaskStore = {
      loadProjects: vi.fn(),
      projects: vi.fn().mockReturnValue([]),
      currentProjectId: vi.fn().mockReturnValue(null),
      isProjectsInitialized: vi.fn().mockReturnValue(true),
      currentProject: vi.fn().mockReturnValue(null),
    };

    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: TaskStore, useValue: mockTaskStore },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    rightBarService = TestBed.inject(RightBarService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle collapse state', () => {
    expect(component.isCollapsed).toBe(true);
    const emitSpy = vi.spyOn(component.toggleSidebar, 'emit');

    component.onToggleCollapse();

    expect(component.isCollapsed).toBe(false);
    expect(emitSpy).toHaveBeenCalledWith(false);
  });

  it('should set isOpen via input', () => {
    component.isOpen = true;
    expect(component.isCollapsed).toBe(false);
    expect(component.isOpen).toBe(true);
  });

  it('should handle hover expansion when collapsed', () => {
    component.isCollapsed = true;

    component.onMouseEnter();
    expect(component.isHoverExpanded).toBe(true);
    expect(component.isExpanded).toBe(true);

    component.onMouseLeave();
    expect(component.isHoverExpanded).toBe(false);
  });

  it('should toggle submenu', () => {
    const mockItem = { id: 'test', label: 'test', icon: 'hub', children: [{ id: 'child', label: 'child', icon: 'star' }] } as MenuItem;
    const event = { preventDefault: vi.fn(), stopPropagation: vi.fn() } as unknown as Event;

    component.toggleSubMenu(mockItem, event);
    expect(component.expandedMenuIds.has('test')).toBe(true);

    component.toggleSubMenu(mockItem, event);
    expect(component.expandedMenuIds.has('test')).toBe(false);
  });

  it('should expose only active Portfolio v1.0 menu items with no 404 routes', () => {
    expect(component.menuItems.map((m) => m.id)).toEqual(['tasks-projects', 'collaboration']);
    const collabChildren = component.menuItems[1].children ?? [];
    expect(collabChildren.map((c) => c.action)).toEqual(['manage-members', 'open-copilot']);
  });

  it('should open AI CoPilot panel via RightBarService when CoPilot action is triggered', () => {
    const collabFixture = TestBed.createComponent(CollaborationComponent);
    const collab = collabFixture.componentInstance;
    const event = { preventDefault: vi.fn() } as unknown as Event;

    collab.onChildClick({ id: 'copilot', label: 'SIDEBAR.COPILOT', icon: 'auto_awesome', action: 'open-copilot' }, event);

    expect(rightBarService.activeFeature()).toBe('copilot');
  });

  it('should show inline notice instead of alert when managing members without an active project', () => {
    const collabFixture = TestBed.createComponent(CollaborationComponent);
    const collab = collabFixture.componentInstance;
    const event = { preventDefault: vi.fn() } as unknown as Event;

    collab.onChildClick({ id: 'manage-members', label: 'SIDEBAR.MANAGE_MEMBERS', icon: 'manage_accounts', action: 'manage-members' }, event);

    expect(collab.noticeMessage()).toContain('chọn một dự án');
  });
});
