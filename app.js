(() => {
  const WA_PHONE = '79627757753';

  const roomSelect = document.getElementById('roomSelect');
  const checkInInput = document.getElementById('checkIn');
  const checkOutInput = document.getElementById('checkOut');
  const guestsMinus = document.getElementById('guestsMinus');
  const guestsPlus = document.getElementById('guestsPlus');
  const guestsValue = document.getElementById('guestsValue');
  const nightsReadout = document.getElementById('nightsReadout');
  const extraButtons = Array.from(document.querySelectorAll('.chip[data-extra]'));
  const guestNameInput = document.getElementById('guestName');
  const guestNoteInput = document.getElementById('guestNote');
  const waPreview = document.getElementById('waPreview');
  const waSendBtn = document.getElementById('waSendBtn');
  const selectRoomButtons = Array.from(document.querySelectorAll('[data-select-room]'));
  const roomCards = Array.from(document.querySelectorAll('[data-room-card]'));

  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileBar = document.getElementById('mobileBar');
  const heroSection = document.querySelector('.hero');
  const bookingSection = document.getElementById('booking');

  let guests = 2;
  const selectedExtras = new Set();

  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function parseISODate(value) {
    if (!value) return null;
    const parts = value.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(date, days) {
    const copy = new Date(date.getTime());
    copy.setDate(copy.getDate() + days);
    return copy;
  }

  function formatRuDate(value) {
    const date = parseISODate(value);
    if (!date) return 'не указано';
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  function pluralize(count, one, few, many) {
    const mod100 = Math.abs(count) % 100;
    const mod10 = mod100 % 10;
    if (mod100 > 10 && mod100 < 20) return many;
    if (mod10 > 1 && mod10 < 5) return few;
    if (mod10 === 1) return one;
    return many;
  }

  function initDates() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const defaultIn = addDays(today, 1);
    const defaultOut = addDays(defaultIn, 2);

    checkInInput.min = toISODate(today);
    checkInInput.value = toISODate(defaultIn);
    checkOutInput.min = toISODate(addDays(defaultIn, 1));
    checkOutInput.value = toISODate(defaultOut);
  }

  function syncDates() {
    const inDate = parseISODate(checkInInput.value);
    if (!inDate) return;

    const minOut = addDays(inDate, 1);
    checkOutInput.min = toISODate(minOut);

    const outDate = parseISODate(checkOutInput.value);
    if (!outDate || outDate <= inDate) {
      checkOutInput.value = toISODate(minOut);
    }
  }

  function getNights() {
    const inDate = parseISODate(checkInInput.value);
    const outDate = parseISODate(checkOutInput.value);
    if (!inDate || !outDate) return 0;
    const diff = Math.round((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  function updateRoomCardHighlight() {
    const current = roomSelect.value;
    roomCards.forEach((card) => {
      card.classList.toggle('is-selected', card.dataset.roomCard === current);
    });
  }

  function updateMessage() {
    syncDates();
    const room = roomSelect.value;
    const nights = getNights();
    const nightsText = nights > 0
      ? `${nights} ${pluralize(nights, 'ночь', 'ночи', 'ночей')}`
      : 'даты уточню';

    nightsReadout.textContent = nightsText;
    guestsValue.textContent = String(guests);
    guestsMinus.disabled = guests <= 1;
    guestsPlus.disabled = guests >= 20;

    const lines = [
      'Здравствуйте! Хочу забронировать номер в гостевом доме «Кубачи».',
      `Номер: ${room}`,
      `Заезд: ${formatRuDate(checkInInput.value)}`,
      `Выезд: ${formatRuDate(checkOutInput.value)} (${nightsText})`,
      `Гости: ${guests} ${pluralize(guests, 'человек', 'человека', 'человек')}`,
    ];

    if (selectedExtras.size > 0) {
      lines.push(`Дополнительно: ${Array.from(selectedExtras).join(', ')}`);
    }

    const name = guestNameInput.value.trim();
    if (name) {
      lines.push(`Имя: ${name}`);
    }

    const note = guestNoteInput.value.trim();
    if (note) {
      lines.push(`Комментарий: ${note}`);
    }

    lines.push('Подскажите, пожалуйста, свободно ли на эти даты и какая будет цена.');

    const text = lines.join('\n');
    waPreview.textContent = text;
    waSendBtn.href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;

    updateRoomCardHighlight();
  }

  // Events
  initDates();
  updateMessage();

  roomSelect.addEventListener('change', updateMessage);
  checkInInput.addEventListener('change', updateMessage);
  checkOutInput.addEventListener('change', updateMessage);
  guestNameInput.addEventListener('input', updateMessage);
  guestNoteInput.addEventListener('input', updateMessage);

  guestsMinus.addEventListener('click', () => {
    if (guests > 1) {
      guests -= 1;
      updateMessage();
    }
  });

  guestsPlus.addEventListener('click', () => {
    if (guests < 20) {
      guests += 1;
      updateMessage();
    }
  });

  extraButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.extra;
      const isPressed = btn.getAttribute('aria-pressed') === 'true';
      const nextState = !isPressed;
      btn.setAttribute('aria-pressed', String(nextState));
      if (nextState) {
        selectedExtras.add(key);
      } else {
        selectedExtras.delete(key);
      }
      updateMessage();
    });
  });

  selectRoomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.selectRoom;
      if (chosen) {
        roomSelect.value = chosen;
        updateMessage();
      }
      bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      roomSelect.classList.add('is-highlighted');
      window.setTimeout(() => {
        roomSelect.classList.remove('is-highlighted');
      }, 1500);
    });
  });

  // Mobile menu
  function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !open;
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Sticky mobile bar visibility
  if ('IntersectionObserver' in window && heroSection && bookingSection && mobileBar) {
    let heroVisible = true;
    let bookingVisible = false;

    const syncMobileBar = () => {
      mobileBar.classList.toggle('is-visible', !heroVisible && !bookingVisible);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === heroSection) {
            heroVisible = entry.isIntersecting;
          }
          if (entry.target === bookingSection) {
            bookingVisible = entry.isIntersecting;
          }
        });
        syncMobileBar();
      },
      { threshold: 0.15 }
    );

    observer.observe(heroSection);
    observer.observe(bookingSection);
  }
})();
