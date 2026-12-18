import { type Page, type Locator, expect } from '@playwright/test';

export interface CreateTaskData {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
}

export class KanbanPage {
  readonly page: Page;

  readonly board: Locator;
  readonly columns: Locator;
  readonly addTaskBtn: Locator;
  readonly taskModal: Locator;
  readonly taskTitleInput: Locator;
  readonly taskDescInput: Locator;
  readonly taskSubmitBtn: Locator;
  readonly taskCancelBtn: Locator;
  readonly searchInput: Locator;
  readonly sidebar: Locator;
  readonly createProjectBtn: Locator;
  readonly projectDrawerBtn: Locator;
  readonly newProjectModal: Locator;
  readonly projectNameInput: Locator;
  readonly projectSubmitBtn: Locator;
  readonly memberEmailInput: Locator;
  readonly inviteSubmitBtn: Locator;
  readonly copilotTriggerBtn: Locator;
  readonly copilotPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.board = page.locator('.deadline-board').first();
    this.columns = page.locator('.deadline-col-body');
    this.addTaskBtn = page.locator('.btn-create-main');

    this.taskModal = page.locator('.create-task-dialog');
    this.taskTitleInput = page.locator('input[formControlName="title"]');
    this.taskDescInput = page.locator('textarea[formControlName="description"]');
    this.taskSubmitBtn = page.locator('button[type="submit"].btn-submit');
    this.taskCancelBtn = page.locator('button.btn-cancel');
    this.searchInput = page.locator('input.search-real-input');
    this.sidebar = page.locator('app-sidebar');
    this.createProjectBtn = page.getByRole('button', { name: /tạo dự án/i }).first();
    this.projectDrawerBtn = page.locator('.submenu-item').filter({ hasText: /quản lý thành viên|manage members/i }).first();
    this.newProjectModal = page.locator('.modal-container');
    this.projectNameInput = page.locator('input#projectName');
    this.projectSubmitBtn = this.newProjectModal.getByRole('button', { name: /tạo dự án/i });
    this.memberEmailInput = page.getByRole('textbox', { name: /user id/i }).first();
    this.inviteSubmitBtn = page.locator('button[type="submit"]').first();
    this.copilotTriggerBtn = page
      .locator('app-right-bar button')
      .filter({ has: page.locator('mat-icon', { hasText: 'smart_toy' }) })
      .first();
    this.copilotPanel = page.locator('app-copilot-feature').first();
  }

  async goto(): Promise<void> {
    await this.page.goto('/kanban');
    await this.page.waitForLoadState('networkidle');
  }

  async openCreateTaskModal(): Promise<void> {
    await this.addTaskBtn.click();
    await expect(this.taskModal).toBeVisible();
  }

  async createTask(data: CreateTaskData): Promise<void> {
    await this.openCreateTaskModal();
    await this.taskTitleInput.fill(data.title);
    if (data.description) {
      await this.taskDescInput.fill(data.description);
    }
    await this.taskSubmitBtn.click();
    await expect(this.taskModal).toBeHidden({ timeout: 8_000 });
  }

  async searchTask(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
  }

  getTaskCard(title: string): Locator {
    return this.page.locator('app-task-card').filter({ hasText: title }).first();
  }

  async deleteTask(title: string): Promise<void> {
    const card = this.getTaskCard(title);
    await card.click();

    const modal = this.page.locator('.modal-frame').first();
    await expect(modal).toBeVisible();

    const deleteBtn = modal.locator('button[matTooltip="Xóa tác vụ"]');
    await deleteBtn.click();

    await expect(this.getTaskCard(title)).toBeHidden({ timeout: 8_000 });
  }

  /**
   * Angular CDK Drag & Drop listens to pointer/mouse move steps rather than HTML5 drag events.
   */
  async dragTaskToColumn(taskTitle: string, targetColumnIndex: number): Promise<void> {
    const taskCard = this.getTaskCard(taskTitle);
    const targetDropList = this.columns.nth(targetColumnIndex).locator('.tasks-list').first();

    await expect(taskCard).toBeVisible();
    await expect(targetDropList).toBeVisible();

    const sourceBox = await taskCard.boundingBox();
    const targetBox = await targetDropList.boundingBox();
    if (!sourceBox || !targetBox) {
      throw new Error('Could not compute bounding boxes for CDK drag-and-drop');
    }

    const startX = sourceBox.x + sourceBox.width / 2;
    const startY = sourceBox.y + sourceBox.height / 2;
    const endX = targetBox.x + targetBox.width / 2;
    const endY = targetBox.y + Math.min(targetBox.height / 2, 60);

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();
    await this.page.mouse.move(startX + 8, startY + 8, { steps: 3 });
    await this.page.mouse.move(endX, endY, { steps: 15 });
    await this.page.mouse.up();
  }

  async createProject(name: string): Promise<void> {
    const switcherBtn = this.page.locator('.switcher-btn');
    if (await switcherBtn.isVisible()) {
      await switcherBtn.click();
      await expect(this.page.locator('.switcher-dropdown')).toBeVisible();
    }

    const createBtn = this.page.locator('.switcher-dropdown .create-btn');
    if (await createBtn.isVisible()) {
      await createBtn.click();
    } else {
      await this.createProjectBtn.click();
    }
    await expect(this.newProjectModal).toBeVisible();
    await this.projectNameInput.fill(name);
    await this.projectSubmitBtn.click();
    await expect(this.newProjectModal).toBeHidden({ timeout: 10_000 });
  }

  async openMemberModal(): Promise<void> {
    if (!(await this.projectDrawerBtn.isVisible())) {
      const hopTacMenu = this.page.locator('app-sidebar').getByText(/hợp tác|collaboration/i).first();
      if (await hopTacMenu.isVisible()) {
        await hopTacMenu.click();
      }
      await this.projectDrawerBtn.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    }

    await this.projectDrawerBtn.evaluate((node) => (node as HTMLElement).click());
    await expect(this.page.locator('#member-modal-title')).toBeVisible({ timeout: 10_000 });
  }

  async inviteMemberToProject(userId: string, expectedStatus = 201): Promise<number> {
    await this.openMemberModal();

    await expect(this.memberEmailInput).toBeVisible();
    await this.memberEmailInput.fill(userId);

    const [response] = await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/members') && res.request().method() === 'POST'
      ),
      this.inviteSubmitBtn.click(),
    ]);

    expect(response.status()).toBe(expectedStatus);

    if (expectedStatus === 201) {
      await this.page.locator('button.close-btn').first().click();
    }
    return response.status();
  }

  async openCopilotPanel(): Promise<void> {
    await expect(this.copilotTriggerBtn).toBeVisible({ timeout: 10_000 });
    await this.copilotTriggerBtn.click();
    await expect(this.copilotPanel).toBeVisible({ timeout: 10_000 });
  }
}
