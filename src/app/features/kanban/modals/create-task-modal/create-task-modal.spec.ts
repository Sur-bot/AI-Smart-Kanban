import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideTranslateService } from '@ngx-translate/core';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CreateTaskModalComponent } from './create-task-modal';
import { TaskStore } from '@core/state/task.store';
import { AuthService } from '@core/auth/auth.service';
import { CreateTaskPayload, TaskItem } from '@core/models/task.model';

describe('CreateTaskModalComponent', () => {
  let component: CreateTaskModalComponent;
  let fixture: ComponentFixture<CreateTaskModalComponent>;
  let mockTaskStore: {
    currentProjectId: ReturnType<typeof signal<string | null>>;
    error: ReturnType<typeof signal<string | null>>;
    members: ReturnType<typeof signal<unknown[]>>;
    createTask: ReturnType<typeof vi.fn>;
  };
  let mockAuthService: {
    user: ReturnType<typeof signal<any>>;
  };

  beforeEach(async () => {
    vi.useFakeTimers();

    mockTaskStore = {
      currentProjectId: signal<string | null>('proj-123'),
      error: signal<string | null>(null),
      members: signal<unknown[]>([]),
      createTask: vi.fn(),
    };

    mockAuthService = {
      user: signal({
        id: 'user-1',
        email: 'dev@digit24.vn',
        user_metadata: { full_name: 'Anh Nguyen', avatar_url: null },
      }),
    };

    await TestBed.configureTestingModule({
      imports: [CreateTaskModalComponent],
      providers: [
        provideTranslateService(),
        { provide: TaskStore, useValue: mockTaskStore },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateTaskModalComponent);
    component = fixture.componentInstance;
    component.isOpen = true;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create and initialize default assignee from authenticated user', () => {
    expect(component).toBeTruthy();
    expect(component.assigneeId).toBe('user-1');
    expect(component.assigneeName).toBe('Anh Nguyen');
    expect(component.form.invalid).toBe(true);
  });

  it('should keep form invalid and block submission for empty or whitespace-only title (Validation)', () => {
    component.form.patchValue({ title: '    ' });
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
    expect(component.form.get('title')?.errors?.['whitespace']).toBe(true);

    component.onSubmit();

    expect(mockTaskStore.createTask).not.toHaveBeenCalled();
    expect(component.isSubmitting).toBe(false);
  });

  it('should submit trimmed payload and emit close on successful creation (Happy Path)', () => {
    const closeSpy = vi.spyOn(component.close, 'emit');
    mockTaskStore.createTask.mockImplementation(
      (payload: CreateTaskPayload, callback?: (task: TaskItem) => void) => {
        callback?.({ id: 'task-99', title: payload.title } as TaskItem);
      }
    );

    component.form.patchValue({
      title: '  Thiết kế API Kanban  ',
      description: '  Hoàn thiện endpoint tạo task  ',
    });
    component.toggleHighPriority();
    component.onSubmit();

    expect(mockTaskStore.createTask).toHaveBeenCalledTimes(1);
    const [submittedPayload] = mockTaskStore.createTask.mock.calls[0];
    expect(submittedPayload).toMatchObject({
      title: 'Thiết kế API Kanban',
      description: 'Hoàn thiện endpoint tạo task',
      assigneeId: 'user-1',
      projectId: 'proj-123',
      priority: 'high',
    });
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(component.isSubmitting).toBe(false);
  });

  it('should keep modal open and reset isSubmitting when taskStore.createTask fails (Error Path)', () => {
    const closeSpy = vi.spyOn(component.close, 'emit');
    mockTaskStore.createTask.mockImplementation(() => {
      mockTaskStore.error.set('Không thể tạo tác vụ');
    });

    component.form.patchValue({ title: 'Task gặp lỗi mạng' });
    component.onSubmit();

    expect(mockTaskStore.createTask).toHaveBeenCalledTimes(1);
    expect(closeSpy).not.toHaveBeenCalled();
    expect(mockTaskStore.error()).toBe('Không thể tạo tác vụ');
    expect(component.isSubmitting).toBe(true);

    vi.advanceTimersByTime(1500);
    expect(component.isSubmitting).toBe(false);
  });

  it('should emit openDetail with draft values and close modal when clicking detail link', () => {
    const detailSpy = vi.spyOn(component.openDetail, 'emit');
    const closeSpy = vi.spyOn(component.close, 'emit');
    const event = { preventDefault: vi.fn() } as unknown as Event;

    component.form.patchValue({ title: '  Task chi tiết ', description: ' Mô tả ' });
    component.toggleHighPriority();
    component.onDetailClick(event);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(detailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Task chi tiết',
        description: 'Mô tả',
        priority: 'high',
        projectId: 'proj-123',
      })
    );
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it('should close assignee dropdown first on Escape, then close modal on next Escape', () => {
    const closeSpy = vi.spyOn(component.close, 'emit');
    component.isAssigneeDropdownOpen = true;

    component.onEscape();
    expect(component.isAssigneeDropdownOpen).toBe(false);
    expect(closeSpy).not.toHaveBeenCalled();

    component.onEscape();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });
});
