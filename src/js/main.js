document.addEventListener('DOMContentLoaded', () => {
  const slider = document.querySelector('.tech-slider');
  if (!slider) return;

  const track = slider.querySelector('.tech-slider__track');
  const slides = [...slider.querySelectorAll('.tech-slider__slide')];
  const prevBtn = slider.querySelector('.tech-slider__btn--prev');
  const nextBtn = slider.querySelector('.tech-slider__btn--next');
  const dotsWrap = slider.querySelector('.tech-slider__dots');

  let current = 0;

  // точки прокрутки
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'tech-slider__dot';
    dot.type = 'button';
    dot.setAttribute('aria-label', `Слайд ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = [...dotsWrap.children];

  function goTo(index) {
    // зацикливание слвйдера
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
  track.addEventListener('scroll', () => {
    const slideWidth = track.clientWidth;
    current = Math.round(track.scrollLeft / slideWidth);
    updateDots();
  });

  updateDots();
});
