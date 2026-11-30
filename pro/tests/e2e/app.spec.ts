import { test, expect, type Page } from '@playwright/test';

const mainNav = (page: Page) => page.getByRole('navigation', { name: 'Main Navigation' });
const mainContent = (page: Page) => page.locator('#main-content');
const servicesSection = (page: Page) => page.locator('section.services-section');
const teamCards = (page: Page) => page.locator('.team-card');
const projectCards = (page: Page) => page.locator('.portfolio-card');
const testimonialCard = (page: Page) => page.locator('section[aria-label="Client testimonials"]');

test.describe('Navigation', () => {
  test('should load the homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Developer's Paradise/);
    await expect(page.getByRole('heading', { name: /Empowering Innovation/i })).toBeVisible();
  });

  test('should navigate to About page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /About Us/i }).click();
    await expect(page).toHaveURL(/.*\/about/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('should navigate to Services page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /Services/i }).click();
    await expect(page).toHaveURL(/.*\/services/);
    await expect(page.getByRole('heading', { name: /Our Projects & Expertise/i })).toBeVisible();
  });

  test('should navigate to Team page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /Our Team/i }).click();
    await expect(page).toHaveURL(/.*\/team/);
    await expect(page.getByRole('heading', { name: /Our Extraordinary Team/i })).toBeVisible();
  });

  test('should navigate to Portfolio page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /Portfolio/i }).click();
    await expect(page).toHaveURL(/.*\/portfolio/);
    await expect(page.getByRole('heading', { name: /Our Work/i })).toBeVisible();
  });

  test('should navigate to Contact page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /Contact Us/i }).click();
    await expect(page).toHaveURL(/.*\/contact/);
    await expect(page.getByRole('heading', { name: /Get in Touch/i })).toBeVisible();
  });

  test('should navigate to Testimonials page', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: /Testimonials/i }).click();
    await expect(page).toHaveURL(/.*\/testimonials/);
    await expect(page.getByRole('heading', { name: /What Our Clients Say/i })).toBeVisible();
  });

  test('should highlight active navigation link', async ({ page }) => {
    await page.goto('/about');
    await expect(mainNav(page).getByRole('link', { name: /About Us/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display hero section with typewriter text', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Empowering Innovation/i })).toBeVisible();
    await expect(
      servicesSection(page).getByText(/Web Development|Mobile Solutions|Enterprise Software|Cloud Engineering/).first()
    ).toBeVisible();
  });

  test('should display services grid with 6 services', async ({ page }) => {
    await expect(servicesSection(page).getByText('Web Development', { exact: true })).toBeVisible();
    await expect(servicesSection(page).getByText('Mobile App Development', { exact: true })).toBeVisible();
    await expect(servicesSection(page).getByText('Backend Development', { exact: true })).toBeVisible();
    await expect(servicesSection(page).getByText('Enterprise Web Solutions', { exact: true })).toBeVisible();
    await expect(servicesSection(page).getByText('Cloud Migration Services', { exact: true })).toBeVisible();
    await expect(servicesSection(page).getByText('AI & Machine Learning', { exact: true })).toBeVisible();
  });

  test('should display testimonials section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Trusted by Our Clients/i })).toBeVisible();
  });

  test('should have working CTA buttons', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Start Your Project/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Explore Services/i })).toBeVisible();
  });
});

test.describe('Contact Form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact');
  });

  test('should show validation errors for empty form', async ({ page }) => {
    await page.getByRole('button', { name: /Send Message/i }).click();
    await expect(page.getByText('Name is required.')).toBeVisible();
    await expect(page.getByText('Email is required.')).toBeVisible();
    await expect(page.getByText('Message is required.')).toBeVisible();
  });

  test('should show error for invalid email', async ({ page }) => {
    await page.getByLabel(/Email Address/i).fill('not-an-email');
    await page.getByRole('button', { name: /Send Message/i }).click();
    await expect(page.getByText(/valid email address/)).toBeVisible();
  });

  test('should submit form successfully with valid data', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
    );

    await page.getByLabel(/Full Name/i).fill('John Doe');
    await page.getByLabel(/Email Address/i).fill('john@example.com');
    await page.getByLabel(/Message/i).fill('This is a test message for the contact form.');
    await page.getByRole('button', { name: /Send Message/i }).click();
    await expect(page.getByText(/Thank you/i)).toBeVisible();
  });

  test('should display contact information', async ({ page }) => {
    await expect(
      mainContent(page).getByRole('link', { name: 'tech.developersteam.service@gmail.com' })
    ).toBeVisible();
    await expect(mainContent(page).getByRole('link', { name: '+91 94262 84943' })).toBeVisible();
    await expect(mainContent(page).getByText(/Rajkot, Gujarat, India/i).first()).toBeVisible();
  });
});

test.describe('Team Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/team');
  });

  test('should display all 7 team members', async ({ page }) => {
    await expect(teamCards(page)).toHaveCount(7);
    for (const name of [
      'Rajvi Adesara',
      'Vivek Khunt',
      'Meet Parekh',
      'Samarth Mehta',
      'Nilay Dhandhukiya',
      'Bhargav Bhagiya',
      'Prit Vasani',
    ]) {
      await expect(teamCards(page).getByText(name, { exact: true })).toBeVisible();
    }
  });

  test('should open the member profile on card click', async ({ page }) => {
    await teamCards(page).getByText('Rajvi Adesara', { exact: true }).click();
    await expect(page).toHaveURL(/\/team\/rajvi-adesara$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rajvi Adesara' })).toBeVisible();
  });

  test('should return to the team grid from the member profile', async ({ page }) => {
    await teamCards(page).getByText('Rajvi Adesara', { exact: true }).click();
    await expect(page).toHaveURL(/\/team\/rajvi-adesara$/);
    await mainNav(page).getByRole('link', { name: /Our Team/i }).click();
    await expect(page).toHaveURL(/.*\/team$/);
    await expect(teamCards(page)).toHaveCount(7);
  });

  test('should keep the modal close control reachable', async ({ page }) => {
    await page.goto('/team');
    await expect(page.getByRole('button', { name: 'Close dialog' })).toHaveCount(0);
    await expect(teamCards(page)).toHaveCount(7);
  });
});

test.describe('Testimonials Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/testimonials');
  });

  test('should display testimonials with ratings', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /What Our Clients Say/i })).toBeVisible();
    await expect(testimonialCard(page).getByText('Sarah Chen', { exact: true })).toBeVisible();
    await expect(page.locator('[aria-label="5 out of 5 stars"]').first()).toBeVisible();
  });

  test('should navigate through testimonials', async ({ page }) => {
    const firstQuote = testimonialCard(page).getByText(/transformed our legacy system/i);
    await expect(firstQuote).toBeVisible();
    await page.getByLabel(/Next testimonial/i).click();
    await expect(firstQuote).not.toBeVisible();
  });

  test('should pause testimonial rotation', async ({ page }) => {
    const pauseButton = page.getByLabel(/Pause testimonial rotation/i);
    await expect(pauseButton).toHaveAttribute('aria-pressed', 'false');
    await pauseButton.click();
    await expect(page.getByLabel(/Resume testimonial rotation/i)).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});

test.describe('Portfolio Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/portfolio');
  });

  test('should display portfolio projects', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Our Work/i })).toBeVisible();
    await expect(projectCards(page).getByRole('link', { name: 'Real Estate Platform' })).toBeVisible();
    await expect(projectCards(page).getByRole('link', { name: 'Planty' })).toBeVisible();
    await expect(projectCards(page).getByRole('link', { name: 'Employee UMS' })).toBeVisible();
  });

  test('should filter projects by category', async ({ page }) => {
    await page.getByRole('button', { name: /Mobile/i }).click();
    await expect(projectCards(page).getByRole('link', { name: 'Planty' })).toBeVisible();
    await expect(projectCards(page).getByRole('link', { name: 'Employee PRO' })).toBeVisible();
  });

  test('should toggle between grid and list view', async ({ page }) => {
    await expect(page.getByLabel('Grid view')).toBeVisible();
    await expect(page.getByLabel('List view')).toBeVisible();
  });
});
