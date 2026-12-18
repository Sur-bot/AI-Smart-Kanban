import { test, expect } from '@playwright/test';
import { KanbanPage } from '../../pages/kanban.page';

test.describe('Kanban — AI CoPilot Integration', () => {
  let kanbanPage: KanbanPage;

  test.beforeEach(async ({ page }) => {
    kanbanPage = new KanbanPage(page);
    await kanbanPage.goto();
  });

  test('TC-AI-001: Mở panel AI CoPilot từ Right-bar và hiển thị quota + ô nhập liệu', async () => {
    await kanbanPage.openCopilotPanel();

    await expect(kanbanPage.copilotPanel.locator('app-quota-badge')).toBeVisible();
    await expect(kanbanPage.copilotPanel.locator('app-chat-input textarea')).toBeVisible();
  });

  test('TC-AI-002: Gửi câu hỏi ngắn tới AI CoPilot và nhận phản hồi từ Backend thật', async ({ page }) => {
    await kanbanPage.openCopilotPanel();

    const textarea = kanbanPage.copilotPanel.locator('app-chat-input textarea');
    const sendBtn = kanbanPage.copilotPanel.locator('app-chat-input button');

    await textarea.fill('Xin chào, hãy tóm tắt nhanh trạng thái dự án hiện tại.');

    const [chatResponse] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/ai/chat') && res.request().method() === 'POST',
        { timeout: 25_000 }
      ),
      sendBtn.click(),
    ]);

    expect(
      chatResponse.status(),
      'POST /api/ai/chat cần trả về 200 (kiểm tra GEMINI_API_KEY thật ở Backend nếu trả 500)'
    ).toBe(200);

    await expect(kanbanPage.copilotPanel.locator('app-chat-message').last()).toBeVisible({
      timeout: 15_000,
    });
  });
});
