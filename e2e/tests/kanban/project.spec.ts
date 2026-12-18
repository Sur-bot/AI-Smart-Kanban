import { test, expect } from '@playwright/test';
import { KanbanPage } from '../../pages/kanban.page';

const UID = Date.now().toString().slice(-6);
const TEST_PROJECT_TITLE = `[E2E] Project ${UID}`;
const INVITE_UUID = process.env['E2E_TEST_INVITE_UUID'] || '';
const NON_EXISTENT_UUID = '00000000-0000-0000-0000-000000000000';

test.describe('Kanban — Project Management', () => {
  let kanbanPage: KanbanPage;

  test.beforeEach(async ({ page }) => {
    kanbanPage = new KanbanPage(page);
    await kanbanPage.goto();
  });

  test('TC-PROJ-001: Tạo dự án mới thành công', async ({ page }) => {
    await kanbanPage.createProject(TEST_PROJECT_TITLE);

    const projectInToolbar = page.locator('app-page-toolbar').getByText(TEST_PROJECT_TITLE);
    await expect(projectInToolbar).toBeVisible({ timeout: 10_000 });
  });

  test('TC-PROJ-002: Mời thành viên thật vào dự án (Happy Path)', async ({ page }) => {
    expect(
      INVITE_UUID,
      'Thiếu E2E_TEST_INVITE_UUID hợp lệ trong .env.test (không mock API để tránh Pass ảo)'
    ).toMatch(/^[0-9a-f-]{36}$/i);

    await kanbanPage.createProject(`${TEST_PROJECT_TITLE} Invite`);
    await expect(
      page.locator('app-page-toolbar').getByText(`${TEST_PROJECT_TITLE} Invite`)
    ).toBeVisible({ timeout: 10_000 });

    await kanbanPage.inviteMemberToProject(INVITE_UUID, 201);
  });

  test('TC-PROJ-003: Từ chối mời User ID không tồn tại với HTTP 400 (Error Path)', async ({ page }) => {
    await kanbanPage.createProject(`${TEST_PROJECT_TITLE} InvalidInvite`);
    await expect(
      page.locator('app-page-toolbar').getByText(`${TEST_PROJECT_TITLE} InvalidInvite`)
    ).toBeVisible({ timeout: 10_000 });

    await kanbanPage.inviteMemberToProject(NON_EXISTENT_UUID, 400);
  });
});
