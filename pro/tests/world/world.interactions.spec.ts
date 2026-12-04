import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

test.describe('World route Phase 5 interactions and controls', () => {
  test('toggles mood/time, opens profile drawer via accessible roster, and resets camera', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.goto('/world');
    await waitForScene(page);
    await page.getByTestId('world-loading-screen').waitFor({ state: 'detached', timeout: 60_000 }).catch(() => {});

    const moodButton = page.getByTestId('toggle-mood');
    await expect(moodButton).toHaveText('Live IST');
    await moodButton.click();
    await expect(moodButton).toHaveText('Day');
    await moodButton.click();
    await expect(moodButton).toHaveText('Night');
    await moodButton.click();
    await expect(moodButton).toHaveText('Live IST');

    // Open profile quick-peek via AccessibleRoster keyboard focus + Enter
    const rajviButton = page.getByTestId('accessible-roster').getByRole('button', {
      name: 'Rajvi Adesara',
    });
    await rajviButton.focus();
    await rajviButton.press('Enter');

    const prompt = page.getByTestId('profile-prompt');
    await expect(prompt).toBeVisible();
    await expect(prompt.getByRole('link', { name: /View Full Profile/i })).toHaveAttribute(
      'href',
      '/team/rajvi-adesara'
    );

    // Reset camera closes drawer cleanly
    await page.getByTestId('reset-camera').click();
    await expect(prompt).toBeHidden();

    // ScrollHint fades away after scrolling
    await expect(page.getByTestId('scroll-hint')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 300));
    await expect(page.getByTestId('scroll-hint')).toBeHidden();
    await page.getByTestId('reset-camera').click();

    // Pause control toggles aria-pressed cleanly
    const pauseButton = page.getByTestId('toggle-pause');
    await expect(pauseButton).toHaveAttribute('aria-pressed', 'false');
    await pauseButton.click();
    await expect(pauseButton).toHaveAttribute('aria-pressed', 'true');
    await pauseButton.click();
    await expect(pauseButton).toHaveAttribute('aria-pressed', 'false');

    // Opt-in audio toggle starts muted (false) and toggles cleanly
    const audioButton = page.getByTestId('toggle-audio');
    await expect(audioButton).toHaveAttribute('aria-pressed', 'false');
    await audioButton.click();
    await expect(audioButton).toHaveAttribute('aria-pressed', 'true');
    await audioButton.click();
    await expect(audioButton).toHaveAttribute('aria-pressed', 'false');

    // Studio Projects & Contact HQ modals
    const projectsBtn = page
      .getByTestId('accessible-roster')
      .getByRole('button', { name: 'Studio Projects' });
    await projectsBtn.focus();
    await projectsBtn.press('Enter');
    await expect(page.getByTestId('project-showcase-modal')).toBeVisible();

    const contactBtn = page
      .getByTestId('accessible-roster')
      .getByRole('button', { name: 'Contact HQ' });
    await contactBtn.focus();
    await contactBtn.press('Enter');
    await expect(page.getByTestId('contact-modal')).toBeVisible();

    // Keyboard-only path from AccessibleRoster to /team/:slug and back to /world
    await rajviButton.focus();
    await rajviButton.press('Enter');
    const profileLink = page.getByTestId('profile-prompt').getByRole('link', {
      name: /View Full Profile/i,
    });
    await profileLink.focus();
    await profileLink.press('Enter');
    await expect(page).toHaveURL(/\/team\/rajvi-adesara/);
    await page.goBack();
    await expect(page).toHaveURL(/\/world/);
  });
});
