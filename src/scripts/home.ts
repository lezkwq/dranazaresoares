import { appointmentUrl } from '../data/whatsapp';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function connectAppointment() {
  const form = document.querySelector<HTMLFormElement>('#pedido-avaliacao');
  const name = document.querySelector<HTMLInputElement>('#nome');
  const interest = document.querySelector<HTMLSelectElement>('#interesse');
  const submit = document.querySelector<HTMLButtonElement>('#enviar-avaliacao');
  const error = document.getElementById('erro-nome');
  const fallback = document.getElementById('alternativa-whatsapp');
  const fallbackLink = document.querySelector<HTMLAnchorElement>('#abrir-conversa');
  const section = document.getElementById('avaliacao');
  if (!form || !name || !interest || !submit || !error || !fallback || !fallbackLink || !section) return;

  form.addEventListener('input', () => {
    if (name.value.trim()) {
      error.hidden = true;
      name.removeAttribute('aria-invalid');
    }
    fallback.hidden = true;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const visitorName = name.value.trim();
    if (!visitorName) {
      error.hidden = false;
      name.setAttribute('aria-invalid', 'true');
      name.focus();
      return;
    }

    const url = appointmentUrl(visitorName, interest.value);
    fallbackLink.href = url;
    fallback.hidden = false;
    const conversation = window.open('about:blank', '_blank');
    if (!conversation) {
      fallbackLink.focus();
      return;
    }
    conversation.opener = null;
    conversation.location.replace(url);
  });

  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-appointment-link]')) {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.interest) interest.value = link.dataset.interest;
      fallback.hidden = true;
      if (location.hash !== '#avaliacao') history.replaceState(history.state, '', '#avaliacao');
      section.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
      const nextField = !name.value.trim() ? name : interest.value ? submit : interest;
      nextField.focus({ preventScroll: true });
    });
  }

  submit.disabled = false;
}

function connectGallery() {
  const dialog = document.querySelector<HTMLDialogElement>('#fotos-clinica');
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-gallery-index]')];
  const photo = dialog?.querySelector<HTMLImageElement>('.lightbox-photo');
  const close = dialog?.querySelector<HTMLButtonElement>('.lightbox-close');
  const caption = document.getElementById('foto-descricao');
  const position = document.getElementById('foto-posicao');
  if (!dialog || !photo || !close || !caption || !position || !links.length || !dialog.showModal) return;

  let current = 0;
  let opener: HTMLAnchorElement | undefined;
  let touch: { id: number; x: number; y: number } | undefined;

  const selectPhoto = (index: number) => {
    const nextIndex = (index + links.length) % links.length;
    const next = links[nextIndex];
    if (!next) return;
    current = nextIndex;
    const text = next.querySelector('img')?.alt ?? '';
    photo.src = next.href;
    photo.alt = text;
    caption.textContent = text;
    position.textContent = `${current + 1} / ${links.length}`;
  };

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      selectPhoto(index);
      dialog.showModal();
    });
  });

  for (const control of dialog.querySelectorAll<HTMLButtonElement>('[data-gallery-step]')) {
    control.addEventListener('click', () => selectPhoto(current + Number(control.dataset.galleryStep)));
  }

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    selectPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  photo.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' && event.isPrimary) {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  photo.addEventListener('pointerup', (event) => {
    if (touch?.id !== event.pointerId) return;
    const deltaX = event.clientX - touch.x;
    const deltaY = event.clientY - touch.y;
    touch = undefined;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      selectPhoto(current + (deltaX < 0 ? 1 : -1));
    }
  });
  photo.addEventListener('pointercancel', () => { touch = undefined; });
}

function connectFaq() {
  const items = [...document.querySelectorAll<HTMLDetailsElement>('.faq details')];
  for (const item of items) {
    const summary = item.querySelector('summary');
    summary?.setAttribute('aria-expanded', String(item.open));
    item.addEventListener('toggle', () => {
      summary?.setAttribute('aria-expanded', String(item.open));
      if (!item.open) return;
      items.forEach((other) => { if (other !== item && other.open) other.open = false; });
      window.setTimeout(() => {
        if (item.open && item.getBoundingClientRect().bottom > window.innerHeight - 12) {
          item.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        }
      }, reducedMotion.matches ? 0 : 310);
    });
  }
}

function connectReviews() {
  const carousel = document.querySelector<HTMLElement>('[data-review-carousel]');
  const track = carousel?.querySelector<HTMLElement>('[data-review-list]');
  const controls = carousel?.querySelector<HTMLElement>('[data-review-controls]');
  const previous = controls?.querySelector<HTMLButtonElement>('[data-review-previous]');
  const next = controls?.querySelector<HTMLButtonElement>('[data-review-next]');
  const position = controls?.querySelector<HTMLElement>('[data-review-position]');
  const cards = [...(track?.querySelectorAll('li') ?? [])];
  const [first, second] = cards;
  if (!carousel || !track || !controls || !previous || !next || !position || !first || !second) return;

  const measure = () => {
    const step = Math.max(second.offsetLeft - first.offsetLeft, 1);
    const visible = Math.min(cards.length, Math.max(Math.round(track.clientWidth / step), 1));
    const lastStart = cards.length - visible;
    const index = Math.min(lastStart, Math.max(Math.round(track.scrollLeft / step), 0));
    return { index, visible, lastStart };
  };

  const update = () => {
    const { index, visible, lastStart } = measure();
    const range = visible === 1 ? `${index + 1}` : `${index + 1} a ${index + visible}`;
    const label = `${range} de ${cards.length}`;
    if (position.textContent !== label) position.textContent = label;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === lastStart));
  };

  const move = (direction: number) => {
    const { index, lastStart } = measure();
    const target = cards[Math.min(lastStart, Math.max(index + direction, 0))];
    if (target) track.scrollTo({ left: target.offsetLeft - first.offsetLeft, behavior: 'instant' });
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });

  carousel.dataset.enhanced = 'true';
  controls.hidden = false;
  new ResizeObserver(update).observe(track);
  update();
}

function connectFloatingContact() {
  const contact = document.getElementById('whatsapp-flutuante');
  const hero = document.getElementById('avaliacao');
  const form = document.getElementById('pedido-avaliacao');
  const footer = document.getElementById('rodape');
  const dialog = document.querySelector<HTMLDialogElement>('#fotos-clinica');
  if (!contact || !hero || !footer || !dialog) return;

  const compact = window.matchMedia('(max-width: 800px)');
  let pending = false;
  const refreshContact = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const heroInView = compact.matches && hero.getBoundingClientRect().bottom > 0;
      const footerInView = footer.getBoundingClientRect().top < window.innerHeight;
      contact.hidden = heroInView || footerInView || dialog.open || Boolean(form?.matches(':focus-within'));
    });
  };

  document.addEventListener('focusin', refreshContact);
  document.addEventListener('focusout', refreshContact);
  window.addEventListener('scroll', refreshContact, { passive: true });
  window.addEventListener('resize', refreshContact);
  new MutationObserver(refreshContact).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  refreshContact();
}

connectAppointment();
connectGallery();
connectReviews();
connectFaq();
connectFloatingContact();
