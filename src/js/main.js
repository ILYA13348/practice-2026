document.addEventListener('DOMContentLoaded', () => {
  // слвйдер
  const slider = document.querySelector('.tech-slider');

  if (slider) {
    const track = slider.querySelector('.tech-slider__track');
    const slides = [...slider.querySelectorAll('.tech-slider__slide')];
    const prevBtn = slider.querySelector('.tech-slider__btn--prev');
    const nextBtn = slider.querySelector('.tech-slider__btn--next');
    const dotsWrap = slider.querySelector('.tech-slider__dots');

    let current = 0;

    if (dotsWrap) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'tech-slider__dot';
        dot.type = 'button';
        dot.setAttribute('aria-label', `Слайд ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      });
    }

    const dots = dotsWrap ? [...dotsWrap.children] : [];

    function goTo(index) {
      if (index < 0) {
        current = slides.length - 1;
      } else if (index >= slides.length) {
        current = 0;
      } else {
        current = index;
      }

      slides[current].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });

      updateDots();
    }

    function updateDots() {
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === current);
      });
    }

    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));

    track?.addEventListener('scroll', () => {
      const slideWidth = track.clientWidth;
      current = Math.round(track.scrollLeft / slideWidth);
      updateDots();
    });

    updateDots();
  }

  //карточки
  const STORAGE_FAV = 'humanhistory:favorites';
  const STORAGE_HIDDEN = 'humanhistory:hidden';

  const readList = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  };

  const writeList = (key, list) => {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
  };

  let favorites = readList(STORAGE_FAV);
  let hidden = readList(STORAGE_HIDDEN);

  const cards = [...document.querySelectorAll('.card')];

  cards.forEach((card) => {
    const id = card.dataset.id || card.dataset.date;
    if (!id) return;

    const hideBtn = card.querySelector('[data-action="hide"]');
    const favBtn = card.querySelector('[data-action="fav"]');
    const expandBtn = card.querySelector('[data-action="expand"]');

    if (hidden.includes(id)) card.classList.add('card--hidden');

    if (favorites.includes(id)) {
      card.classList.add('card--fav');
      favBtn?.classList.add('is-active');
      favBtn?.setAttribute('aria-pressed', 'true');
    }

    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;

      const expanded = card.classList.toggle('card--expanded');
      card.setAttribute('aria-expanded', String(expanded));
      expandBtn?.setAttribute('aria-expanded', String(expanded));
    });

    card.addEventListener('keydown', (e) => {
      if (e.target.closest('button')) return;

      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const expanded = card.classList.toggle('card--expanded');
        card.setAttribute('aria-expanded', String(expanded));
        expandBtn?.setAttribute('aria-expanded', String(expanded));
      }
    });

    expandBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const expanded = card.classList.toggle('card--expanded');
      expandBtn.setAttribute('aria-expanded', String(expanded));
      expandBtn.setAttribute('aria-label', expanded ? 'Свернуть' : 'Подробнее');
    });

    hideBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      card.classList.toggle('card--hidden');

      if (card.classList.contains('card--hidden')) {
        if (!hidden.includes(id)) hidden.push(id);
        hideBtn.setAttribute('aria-label', 'Показать');
      } else {
        hidden = hidden.filter((x) => x !== id);
        hideBtn.setAttribute('aria-label', 'Скрыть');
      }

      writeList(STORAGE_HIDDEN, hidden);
    });

    favBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isFav = card.classList.toggle('card--fav');
      favBtn.classList.toggle('is-active', isFav);
      favBtn.setAttribute('aria-pressed', String(isFav));

      if (isFav) {
        if (!favorites.includes(id)) favorites.push(id);
      } else {
        favorites = favorites.filter((x) => x !== id);
      }

      writeList(STORAGE_FAV, favorites);
    });
  });

  const toggleBtn = document.querySelector('.catalog__toggle');

  toggleBtn?.addEventListener('click', () => {
    document.querySelectorAll('.card--hidden').forEach((card) => {
      card.classList.remove('card--hidden');

      const hideBtn = card.querySelector('[data-action="hide"]');
      hideBtn?.setAttribute('aria-label', 'Скрыть');
    });

    hidden = [];
    writeList(STORAGE_HIDDEN, hidden);
  });

  // поиск,
  const searchInput = document.querySelector('.header__input');
  const searchForm = document.querySelector('.header__search');
  const emptyMsg = document.querySelector('.catalog__empty');

  function filterCards(query) {
    const q = query.trim().toLowerCase();
    let visible = 0;

    cards.forEach((card) => {
      const isHiddenByUser = card.classList.contains('card--hidden');
      if (isHiddenByUser) {
        card.style.display = '';
        return;
      }

      const haystack = [
        card.dataset.date || '',
        card.querySelector('.card__title')?.textContent || '',
        card.querySelector('.card__text')?.textContent || '',
        card.querySelector('.card__full')?.textContent || ''
      ].join(' ').toLowerCase();

      const match = !q || haystack.includes(q);
      card.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    if (emptyMsg) {
      emptyMsg.hidden = visible > 0 || !q;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => filterCards(searchInput.value));
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      filterCards(searchInput?.value || '');
    });
  }

  //фОРМА
  const contactForm = document.querySelector('.contact__form');
  const statusEl = document.querySelector('.contact__status');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fields = [
        contactForm.elements.name,
        contactForm.elements.email,
        contactForm.elements.event_title,
        contactForm.elements.event_date,
        contactForm.elements.message
      ].filter(Boolean);

      let valid = true;

      fields.forEach((field) => {
        const value = field.value.trim();
        const ok = value.length > 0 && field.checkValidity();
        field.classList.toggle('is-invalid', !ok);
        if (!ok) valid = false;
      });

      if (!valid) {
        if (statusEl) {
          statusEl.textContent = 'Заполните обязательные поля корректно.';
          statusEl.className = 'contact__status is-error';
        }
        return;
      }

      if (statusEl) {
        statusEl.textContent = 'Форма пока недоступна. Попробуйте позже.';
        statusEl.className = 'contact__status is-error';
      }
    });
  }
});
