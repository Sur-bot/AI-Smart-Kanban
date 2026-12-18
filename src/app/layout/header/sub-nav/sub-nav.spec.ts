import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { SubNavComponent } from './sub-nav';

describe('SubNavComponent', () => {
  let component: SubNavComponent;
  let fixture: ComponentFixture<SubNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubNavComponent],
      providers: [provideRouter([]), provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(SubNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should expose only active Tasks and Projects tabs for Portfolio v1.0', () => {
    expect(component.menuList.map((item) => item.route)).toEqual(['/kanban', '/kanban/projects']);
  });

  it('should render semantic navigation without raw SVG elements', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('nav')).toBeTruthy();
    expect(el.querySelectorAll('a[role="menuitem"]').length).toBe(2);
    expect(el.querySelectorAll('svg').length).toBe(0);
    expect(el.querySelectorAll('mat-icon').length).toBe(2);
  });
});
