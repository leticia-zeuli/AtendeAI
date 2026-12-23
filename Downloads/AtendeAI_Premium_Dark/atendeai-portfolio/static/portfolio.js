
/* ==========================================================
   ATENDEAI — PORTFOLIO INTERACTIONS
   Menu responsivo, filtros e visualização de imagens
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* MENU RESPONSIVO */

  const nav = document.querySelector('.nav');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNavigation = document.querySelector('.mobile-navigation');

  function closeMenu() {
    nav?.classList.remove('menu-open');
    mobileNavigation?.classList.remove('open');

    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Abrir menu');
  }

  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';

    nav?.classList.toggle('menu-open', isOpen);
    mobileNavigation?.classList.toggle('open', isOpen);

    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu' : 'Abrir menu'
    );
  });

  mobileNavigation?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', event => {
    if (
      mobileNavigation?.classList.contains('open') &&
      !nav?.contains(event.target) &&
      !mobileNavigation.contains(event.target)
    ) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });

  /* FILTROS DA GALERIA */

  const tabs = [...document.querySelectorAll('.gallery-tabs button')];
  const shots = [...document.querySelectorAll('.shot')];

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(item => {
        item.classList.remove('active');
        item.setAttribute('aria-selected', 'false');
      });

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const filter = tab.dataset.filter;

      shots.forEach(shot => {
        const matches =
          filter === 'all' || shot.dataset.group === filter;

        shot.classList.toggle('hidden', !matches);
        shot.setAttribute('tabindex', matches ? '0' : '-1');
      });
    });
  });

  /* LIGHTBOX */

  const lightbox = document.querySelector('.lightbox');
  const lightboxImage = lightbox?.querySelector('img');
  const lightboxTitle = lightbox?.querySelector('h3');
  const closeButton = lightbox?.querySelector('.lightbox-close');

  let previousFocus = null;

  function openLightbox(shot) {
    if (!lightbox || !lightboxImage || !lightboxTitle) {
      return;
    }

    const imagePath = shot.dataset.image;

    if (!imagePath) {
      return;
    }

    previousFocus = document.activeElement;

    lightboxImage.src = imagePath;
    lightboxImage.alt = shot.querySelector('img')?.alt || 'Imagem ampliada';

    lightboxTitle.textContent =
      shot.dataset.title || 'AtendeAI';

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');

    document.body.style.overflow = 'hidden';

    closeButton?.focus();
  }

  function closeLightbox() {
    if (!lightbox) {
      return;
    }

    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');

    if (lightboxImage) {
      lightboxImage.src = '';
    }

    document.body.style.overflow = '';

    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }

    previousFocus = null;
  }

  shots.forEach(shot => {
    shot.addEventListener('click', () => {
      openLightbox(shot);
    });
  });

  closeButton?.addEventListener('click', closeLightbox);

  lightbox?.addEventListener('click', event => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && lightbox?.classList.contains('open')) {
      closeLightbox();
    }
  });
});
