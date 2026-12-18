import { test, expect } from '@playwright/test';
import { MAPS_OFICIAL, clinic, directWhatsApp, phoneHref } from '../src/data/clinic';
import { interests, treatments } from '../src/data/content';

const photoPaths = [
  ...['hero-nazare', 'consulta', 'marituba', 'espera', 'dra-nazare', 'recepcao', 'sala', 'apoio', 'fachada'].map((photo) => `/images/clinica/${photo}.jpg`),
  ...[...treatments.map(({ id }) => id), 'agenda', 'acessibilidade', 'pagamento', 'whatsapp'].map((icon) => `/images/icones/${icon}.png`),
  clinic.logo, clinic.ogImage, '/favicon.png', '/favicon-32.png', '/apple-touch-icon.png',
];

test('rotas estáticas, compartilhamento, contatos e arquivos reais', async ({ page, request }) => {
  for (const route of ['/', '/privacidade']) {
    const response = await page.goto(`${route}?conferencia=1`);
    expect(response?.status()).toBe(200);
    expect(response?.headers()['x-robots-tag']).toBe('noindex, nofollow');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${clinic.origin}${route}`);
    for (const selector of ['[property="og:image"]', '[property="og:image:secure_url"]', '[name="twitter:image"]']) {
      await expect(page.locator(`meta${selector}`)).toHaveAttribute('content', `${clinic.origin}${clinic.ogImage}`);
    }
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  }

  await page.getByRole('link', { name: 'Voltar ao site' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dentista em Marituba');
  const mapLinks = page.locator('a[href^="https://www.google.com/maps"]');
  expect(await mapLinks.count()).toBe(5);
  for (const link of await mapLinks.all()) await expect(link).toHaveAttribute('href', MAPS_OFICIAL);
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
  expect(schema.hasMap).toBe(MAPS_OFICIAL);
  expect(schema).not.toHaveProperty('aggregateRating');
  for (const { label, href } of clinic.social) {
    await expect(page.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
  }
  await expect(page.locator(`a[href="${phoneHref}"]`).first()).toHaveAttribute('href', phoneHref);
  expect(await page.locator(`a[href="${directWhatsApp}"]`).count()).toBeGreaterThanOrEqual(3);

  for (const path of photoPaths) {
    const asset = await request.get(path);
    const bytes = await asset.body();
    expect(asset.status(), path).toBe(200);
    if (path.endsWith('.png')) {
      expect(asset.headers()['content-type']).toMatch(/^image\/png\b/);
      expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      if (path === clinic.ogImage) {
        expect(bytes.readUInt32BE(16)).toBe(1200);
        expect(bytes.readUInt32BE(20)).toBe(630);
      }
    } else {
      expect(asset.headers()['content-type']).toMatch(/^image\/jpeg\b/);
      expect(bytes.subarray(0, 3).toString('hex')).toBe('ffd8ff');
    }
  }
  expect((await request.get('/images/arquivo-inexistente.jpg')).status()).toBe(404);
});

test('formulário e escolhas abrem apenas o endereço interceptado', async ({ page, context, browserName }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ status: 200, body: 'Navegação de teste interceptada.' }));
  await page.goto('/');
  const name = page.getByLabel('Seu nome');
  const interest = page.getByLabel('O que você procura?');
  const submit = page.getByRole('button', { name: 'Solicitar avaliação' });
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  if (browserName === 'webkit') await skip.focus();
  else await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await skip.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await submit.click();
  await expect(page.getByText('Digite seu nome para continuar.')).toBeVisible();
  await expect(name).toBeFocused();
  await name.fill('   ');
  await name.press('Enter');
  await expect(name).toHaveAttribute('aria-invalid', 'true');

  await page.getByRole('link', { name: 'Aparelho dentário', exact: true }).click();
  await expect(interest).toHaveValue('aparelho');
  await expect(name).toBeFocused();
  await name.fill("  Íris D'Ávila  ");
  await expect(name).not.toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('link', { name: 'Implantes e próteses', exact: true }).click();
  await expect(name).toHaveValue("  Íris D'Ávila  ");
  await expect(interest).toHaveValue('implantes');
  await expect(submit).toBeFocused();
  const privacyPopup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Privacidade (abre em nova aba)', exact: true }).click();
  const privacy = await privacyPopup;
  await expect(privacy.getByRole('heading', { level: 1 })).toHaveText('Política de Privacidade');
  await privacy.close();
  await expect(interest).toHaveValue('implantes');

  const general = 'Gostaria de marcar uma avaliação na Clínica Dra. Nazaré Soares.\n\nQuais horários vocês têm disponíveis?';
  for (const option of [{ id: '', title: '' }, ...interests]) {
    await interest.selectOption(option.id);
    const next = page.waitForEvent('popup');
    await submit.click();
    const destination = await next;
    await destination.waitForURL((url) => url.hostname === 'wa.me');
    let rest = general;
    if (option.id === 'exames') rest = 'Gostaria de saber como agendar um exame na clínica.\n\nQuais horários vocês têm disponíveis e o que preciso levar?';
    else if (option.id && option.id !== 'geral') {
      rest = `Gostaria de marcar uma avaliação.\n\nMeu interesse é ${option.title.toLocaleLowerCase('pt-BR')}.\n\nQuais horários vocês têm disponíveis?`;
    }
    const message = `Oi! Meu nome é Íris D'Ávila.\n\n${rest}`;
    expect(new URL(destination.url()).searchParams.get('text')).toBe(message);
    const raw = destination.url().replaceAll('%27', "'");
    expect(raw).toBe(`https://wa.me/5591981604072?text=${encodeURIComponent(message)}`);
    expect(context.pages()).toHaveLength(2);
    await destination.close();
  }

  await page.getByRole('link', { name: 'Solicitar minha avaliação' }).click();
  await expect(interest).toHaveValue('exames');
  await expect(submit).toBeFocused();
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(new URL(page.url()).search).toBe('');
});

test('galeria, FAQ, foco e WhatsApp flutuante no celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const contact = page.locator('#whatsapp-flutuante');
  await expect(contact).toBeHidden();
  const first = page.locator('[data-gallery-index="0"]');
  await first.scrollIntoViewIfNeeded();
  await expect(contact).toBeVisible();
  await first.focus();
  await first.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(contact).toBeHidden();
  await expect(dialog.getByRole('button', { name: 'Fechar fotos' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('figcaption')).toContainText('painel de madeira');
  await dialog.getByRole('button', { name: 'Próxima foto' }).click();
  await expect(dialog.locator('figcaption')).toContainText('mesa redonda');
  const photo = dialog.locator('.lightbox-photo');
  await photo.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 260, clientY: 170 });
  await photo.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: 80, clientY: 169 });
  await expect(dialog.locator('figcaption')).toContainText('cadeiras verdes');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();

  const items = page.locator('.faq details');
  await expect(page.locator('.faq details[open]')).toHaveCount(0);
  await items.first().locator('summary').press('Space');
  await expect(items.first().locator('summary')).toHaveAttribute('aria-expanded', 'true');
  await items.last().locator('summary').press('Enter');
  await expect(page.locator('.faq details[open]')).toHaveCount(1);
  await expect(items.last().locator('summary')).toHaveAttribute('aria-expanded', 'true');
  await expect(items.last().locator('.answer')).toBeInViewport();
  await page.getByRole('link', { name: 'Solicitar minha avaliação' }).click();
  await expect(page.getByLabel('Seu nome')).toBeFocused();
  await expect(contact).toBeHidden();
});

test('página utilizável sem JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Agendar pelo WhatsApp', exact: true })).toHaveAttribute('href', directWhatsApp);
  await expect(page.locator('#localizacao').getByRole('link', { name: clinic.phone })).toHaveAttribute('href', phoneHref);
  await page.locator('.faq summary').first().click();
  await expect(page.locator('.faq details[open]')).toHaveCount(1);
  await context.close();
});

test('depoimentos, setas, teclado e botão do Google Maps', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');

  const reviews = page.getByRole('region', { name: 'Depoimentos de pacientes' });
  const track = reviews.getByRole('list');
  const position = reviews.locator('[data-review-position]');
  const previous = reviews.getByRole('button', { name: 'Depoimento anterior' });
  const next = reviews.getByRole('button', { name: 'Próximo depoimento' });

  await expect(reviews.getByRole('listitem')).toHaveCount(11);
  await expect(reviews.getByRole('img', { name: '5 de 5 estrelas' })).toHaveCount(11);
  await expect(reviews.getByRole('heading', { name: 'Mery Marques' })).toBeVisible();
  await expect(reviews.locator('.review-avatar').first()).toHaveText('MM');
  await expect(reviews.getByRole('link', { name: 'Ver avaliações no Google' })).toHaveAttribute('href', MAPS_OFICIAL);

  await expect(position).toHaveText('1 a 3 de 11');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await next.click();
  await expect(position).toHaveText('2 a 4 de 11');
  await track.press('ArrowLeft');
  await expect(position).toHaveText('1 a 3 de 11');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(position).toHaveText('1 de 11');
  for (let index = 2; index <= 11; index++) {
    await next.click();
    await expect(position).toHaveText(`${index} de 11`);
  }
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await expect(reviews.getByRole('heading', { name: 'daniele passos' })).toBeInViewport();
  await previous.press('Enter');
  await expect(position).toHaveText('10 de 11');
  await expect(reviews.getByRole('heading', { name: 'Elizabeth Barroso' })).toBeInViewport();

  await expect(page.getByText(/Fotos dos ambientes via|Fotos da clínica via|Foto da clínica via|Nota e quantidade registradas|368 avaliações/)).toHaveCount(0);
});

test('conteúdo e controles acessíveis com zoom de 200%', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const submit = page.getByRole('button', { name: 'Solicitar avaliação' });
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

const viewports = [
  [320, 568], [360, 640], [390, 844], [430, 932], [768, 1024], [800, 900], [801, 900],
  [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [844, 390],
];

for (const [width, height] of viewports) {
  test(`layout ${width} × ${height}`, async ({ page, baseURL }) => {
    const errors: string[] = [];
    const external: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('response', (response) => { if (response.status() >= 400) errors.push(response.url()); });
    page.on('request', (request) => { if (!request.url().startsWith(`${baseURL}/`)) external.push(request.url()); });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    if (height >= 568) await expect(page.getByRole('button', { name: 'Solicitar avaliação' })).toBeInViewport({ ratio: 1 });
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(page.locator('footer')).toBeInViewport();
    const view = await page.evaluate(() => ({ width: window.innerWidth, scroll: document.documentElement.scrollWidth }));
    expect(view.scroll).toBeLessThanOrEqual(view.width);
    expect(errors).toEqual([]);
    expect(external).toEqual([]);
  });
}
