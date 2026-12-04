import { test, expect, type Page } from '@playwright/test';
import { waitForScene } from './helpers';

type ScenePoint = { x: number; y: number } | null;

const projectSceneObject = async (
  page: Page,
  objectName: string,
  yOffset = 0
): Promise<ScenePoint> =>
  page.evaluate(
    ({ name, lift }) => {
      const world = window.__world as {
        scene?: { getObjectByName: (value: string) => unknown };
        cameraObject?: { updateMatrixWorld: () => void };
      };
      const object = world?.scene?.getObjectByName(name) as {
        position?: { clone: () => { x: number; y: number; z: number } };
        getWorldPosition?: (target: unknown) => unknown;
      } | null;
      const camera = world?.cameraObject;

      if (!object?.position || !camera) {
        return null;
      }

      const point = object.position.clone() as {
        x: number;
        y: number;
        z: number;
        project: (value: unknown) => void;
      };
      object.getWorldPosition?.(point);
      point.y += lift;
      camera.updateMatrixWorld();
      point.project(camera);

      return {
        x: ((point.x + 1) / 2) * window.innerWidth,
        y: ((1 - point.y) / 2) * window.innerHeight,
      };
    },
    { name: objectName, lift: yOffset }
  );

const clickSceneObject = async (page: Page, objectName: string, yOffset = 0) => {
  const point = await projectSceneObject(page, objectName, yOffset);
  expect(point, `${objectName} should be projectable`).not.toBeNull();
  await page.mouse.click(point!.x, point!.y);
};

test.describe('World route Phase 5 interactions and controls', () => {
  test('toggles mood/time, opens profile drawer via accessible roster, and resets camera', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.goto('/world');
    await waitForScene(page);
    await page.waitForFunction(
      () =>
        Boolean(window.__world?.loadOrder?.includes('ambient')) &&
        Boolean(
          (window as never as { __world?: { scene?: { getObjectByName: (n: string) => unknown } } })
            .__world?.scene?.getObjectByName('prop_communications_board')
        ),
      { timeout: 60_000 }
    );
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

  test('verifies interactive decor targets, reduced-motion gating, and mobile controls', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/world');
    await waitForScene(page);
    await page.waitForFunction(
      () =>
        Boolean(window.__world?.loadOrder?.includes('ambient')) &&
        Boolean(
          (window as never as { __world?: { scene?: { getObjectByName: (n: string) => unknown } } })
            .__world?.scene?.getObjectByName('prop_communications_board')
        ),
      { timeout: 60_000 }
    );

    const check = await page.evaluate(() => {
      const w = window.__world as {
        scene?: { getObjectByName: (name: string) => unknown };
        camera?: { drift?: number };
      };
      return {
        drift: w?.camera?.drift ?? 0,
        hasBoard: Boolean(w?.scene?.getObjectByName('prop_communications_board')),
        hasScreen: Boolean(w?.scene?.getObjectByName('prop_communications_screen')),
        hasCounter: Boolean(w?.scene?.getObjectByName('prop_entrance_counter')),
        hasCounterTop: Boolean(w?.scene?.getObjectByName('prop_entrance_counter_top')),
      };
    });

    expect(check.drift).toBe(0);
    expect(check.hasBoard).toBe(true);
    expect(check.hasScreen).toBe(true);
    expect(check.hasCounter).toBe(true);
    expect(check.hasCounterTop).toBe(true);

    // Mobile controls: pause and reset work cleanly on 390x844
    const pauseBtn = page.getByTestId('toggle-pause');
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('reset-camera').click();
    await expect(page.getByTestId('world-controls')).toBeVisible();
  });

  test('opens the contact and project overlays from scene props', async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('/world');
    await waitForScene(page);
    await page.waitForFunction(
      () =>
        Boolean(window.__world?.loadOrder?.includes('ambient')) &&
        Boolean(
          (window.__world?.scene as unknown as { getObjectByName: (n: string) => unknown } | undefined)
            ?.getObjectByName('prop_entrance_radio')
        ) &&
        Boolean(
          (window.__world?.scene as unknown as { getObjectByName: (n: string) => unknown } | undefined)
            ?.getObjectByName('prop_entrance_projector')
        ),
      { timeout: 60_000 }
    );
    await page.getByTestId('world-loading-screen').waitFor({ state: 'detached', timeout: 60_000 }).catch(() => {});

    await clickSceneObject(page, 'prop_entrance_radio');
    await expect(page.getByTestId('contact-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('contact-modal')).toBeHidden();

    await clickSceneObject(page, 'prop_communications_board');
    await expect(page.getByTestId('project-showcase-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('project-showcase-modal')).toBeHidden();

    await clickSceneObject(page, 'prop_entrance_projector');
    await expect(page.getByTestId('project-showcase-modal')).toBeVisible();
  });

  test('shows a name card on character hover and opens the drawer on click', async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto('/world');
    await waitForScene(page);
    await page.waitForFunction(
      () => (window.__world?.characters?.length ?? 0) === 7,
      { timeout: 60_000 }
    );
    await page.getByTestId('world-loading-screen').waitFor({ state: 'detached', timeout: 60_000 }).catch(() => {});

    const point = await projectSceneObject(page, 'character_rajvi-adesara', 0.9);
    expect(point).not.toBeNull();

    await page.mouse.move(point!.x, point!.y);
    const card = page.getByTestId('character-name-card');
    await expect(card).toBeVisible({ timeout: 5_000 });
    await expect(card).toContainText('Rajvi Adesara');
    await expect(card).toContainText('Leadership');

    await page.mouse.click(point!.x, point!.y);
    const prompt = page.getByTestId('profile-prompt');
    await expect(prompt).toBeVisible({ timeout: 5_000 });
    await expect(page).toHaveURL(/\/world/);
    await expect(prompt.getByRole('link', { name: /View Full Profile/i })).toHaveAttribute(
      'href',
      '/team/rajvi-adesara'
    );
  });

  test('honours reduced motion with no drift and no ambient walkers', async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/world');
    await waitForScene(page);
    await page.waitForFunction(
      () => (window.__world?.characters?.length ?? 0) === 7,
      { timeout: 60_000 }
    );

    const before = await page.evaluate(() => {
      const camera = window.__world?.cameraObject as
        | { position: { x: number; y: number; z: number } }
        | undefined;
      return camera ? { ...camera.position } : null;
    });
    await page.waitForTimeout(2_000);
    const state = await page.evaluate(() => ({
      drift: window.__world?.camera?.drift ?? 0,
      position: window.__world?.cameraObject
        ? { ...(window.__world.cameraObject as { position: { x: number; y: number; z: number } }).position }
        : null,
      walkers: (window.__world?.characters ?? []).filter((entry) => entry.state === 'walk'),
      hasRadio: Boolean(
        (window.__world?.scene as unknown as { getObjectByName: (n: string) => unknown } | undefined)
          ?.getObjectByName('prop_entrance_radio')
      ),
      hasProjector: Boolean(
        (window.__world?.scene as unknown as { getObjectByName: (n: string) => unknown } | undefined)
          ?.getObjectByName('prop_entrance_projector')
      ),
    }));

    expect(state.drift).toBe(0);
    expect(state.position).not.toBeNull();
    expect(before).not.toBeNull();
    const moved = Math.hypot(
      state.position!.x - before!.x,
      state.position!.y - before!.y,
      state.position!.z - before!.z
    );
    expect(moved).toBeLessThan(0.001);
    expect(state.walkers).toEqual([]);
    expect(state.hasRadio).toBe(true);
    expect(state.hasProjector).toBe(true);
  });
});
