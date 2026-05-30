/* =====================================================
   Yaira's Nail Creations — interactions
   ===================================================== */

// TODO: Replace with Booksy URL once Yaira creates her free account at booksy.com/biz/sign-up
const BOOKING_URL = 'https://www.instagram.com/yairas.nailcreations/';

document.addEventListener('DOMContentLoaded', () => {

  /* ----- LOADER ----- */
  const loader = document.getElementById('loader');
  function hideLoader() { if (loader) loader.classList.add('hidden'); }
  // Hide on window.load OR after 1500 ms — whichever fires first
  let hidden = false;
  function safeHide() { if (!hidden) { hidden = true; hideLoader(); } }
  window.addEventListener('load', () => setTimeout(safeHide, 1200));
  setTimeout(safeHide, 2500); // hard fallback in case window.load never fires (file:// quirk)

  /* ----- YEAR ----- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ----- BOOKING URL hookup ----- */
  document.querySelectorAll('.btn-primary').forEach(el => { el.href = BOOKING_URL; });

  /* ----- CUSTOM CURSOR ----- */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function animateCursor() {
    curX += (mouseX - curX) * 0.18;
    curY += (mouseY - curY) * 0.18;
    cursor.style.transform = `translate(${curX}px, ${curY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .g, .contact-card, .nav-burger').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
  });

  /* ----- NAV scroll state ----- */
  const nav = document.getElementById('nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
    lastY = y;
  });

  /* ----- SCROLL PROGRESS BAR (spring-eased) ----- */
  const scrollProgress = document.getElementById('scrollProgress');
  if (scrollProgress) {
    let target = 0;
    let current = 0;
    function tickProgress() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? (window.scrollY / max) : 0;
      current += (target - current) * 0.18;
      scrollProgress.style.width = (current * 100) + '%';
      requestAnimationFrame(tickProgress);
    }
    tickProgress();
  }

  /* ----- MOBILE MENU ----- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  /* ----- REVEAL on scroll ----- */
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  reveals.forEach(el => io.observe(el));

  /* ----- LIGHTBOX ----- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCap = document.getElementById('lightboxCap');
  const lightboxClose = document.getElementById('lightboxClose');

  document.querySelectorAll('.g').forEach(fig => {
    fig.addEventListener('click', () => {
      const phEl = fig.querySelector('.ph');
      const cap = fig.dataset.cap || '';
      // Mirror the gradient from the placeholder onto the lightbox.
      // When real photos are added, swap to: lightboxImage.style.backgroundImage = `url(${url})`;
      const computed = window.getComputedStyle(phEl).backgroundImage;
      lightboxImage.style.backgroundImage = computed;
      lightboxCap.textContent = cap;
      lightbox.classList.add('open');
      document.body.classList.add('lightbox-open');
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.classList.remove('lightbox-open');
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ----- subtle parallax on hero orb ----- */
  const orb = document.querySelector('.hero-orb');
  if (orb) {
    document.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      orb.style.translate = `${x}px ${y}px`;
    });
  }

  /* ----- ANIMATED COUNTERS ----- */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10) || 0;
      const duration = 2400; // ms
      const start = performance.now();
      function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        // ease-out cubic — slow, deliberate finish
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

  /* ----- MAGNETIC BUTTONS (primary CTAs only) ----- */
  function makeMagnetic(el, options = {}) {
    const {
      distance = 0.35,      // pull multiplier
      triggerArea = 120     // extra px around button where pull begins
    } = options;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    document.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = Math.max(rect.width, rect.height) / 2 + triggerArea;
      if (dist < radius) {
        const strength = 1 - (dist / radius);  // 1 at center, 0 at edge
        targetX = dx * distance * strength;
        targetY = dy * distance * strength;
      } else {
        targetX = 0;
        targetY = 0;
      }
    });

    function tick() {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      el.style.transform = `translate(${currentX}px, ${currentY}px)`;
      requestAnimationFrame(tick);
    }
    tick();
  }

  document.querySelectorAll('.nav-cta, .btn-primary').forEach(makeMagnetic);

  /* ===========================================================
     BOOK SECTION — FullCalendar (Google Calendar feed)
     Replaces the previous iframe so the calendar can be themed in
     CSS to match the site palette. With display: 'background' the
     busy times render as rose-tinted blocks WITHOUT exposing event
     titles or details — clients see "this slot is booked" only.
     Two values to swap in before launch (see PLACEHOLDER comments). */
  (function setupBookCalendar() {
    const calEl = document.getElementById('yaira-calendar');
    if (!calEl) return;
    // FullCalendar's CDN scripts are loaded with `defer`. The defer
    // contract is "after parse, before DOMContentLoaded" but the page-
    // wide DOMContentLoaded handler we're inside fires after defers, so
    // FullCalendar should already be defined here. Bail safely if not.
    if (typeof FullCalendar === 'undefined') return;

    function renderWeeklyHours(calendar) {
      const container = document.getElementById('weekly-hours');
      if (!container) return;
      const GRID_START = 8;
      const GRID_END = 20;
      const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

      const fmtHour = (h) => {
        const hour = Math.floor(h);
        const min = Math.round((h - hour) * 60);
        let display, suffix;
        if (hour === 0) { display = 12; suffix = 'a'; }
        else if (hour < 12) { display = hour; suffix = 'a'; }
        else if (hour === 12) { display = 12; suffix = 'p'; }
        else { display = hour - 12; suffix = 'p'; }
        return min === 0 ? `${display}${suffix}` : `${display}:${String(min).padStart(2, '0')}${suffix}`;
      };

      const view = calendar.view;
      const weekStart = new Date(view.activeStart);
      const lines = [];

      for (let i = 0; i < 7; i++) {
        const day = new Date(weekStart);
        day.setDate(weekStart.getDate() + i);
        const dayStart = new Date(day); dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(day); dayEnd.setHours(23, 59, 59, 999);

        const closed = calendar.getEvents().filter(e => {
          if ((e.title || '').trim().toLowerCase() !== 'closed') return false;
          if (!e.start) return false;
          const end = e.end || e.start;
          return e.start < dayEnd && end > dayStart;
        });

        const label = dayLabels[day.getDay()];

        if (closed.length === 0) {
          lines.push(`${label} ${fmtHour(GRID_START)}–${fmtHour(GRID_END)}`);
          continue;
        }

        const ranges = closed.map(e => {
          const s = e.start;
          const en = e.end || e.start;
          const sH = s < dayStart ? GRID_START : s.getHours() + s.getMinutes() / 60;
          const eH = en > dayEnd ? GRID_END : en.getHours() + en.getMinutes() / 60;
          return { start: Math.max(sH, GRID_START), end: Math.min(eH, GRID_END) };
        }).filter(r => r.start < r.end);

        if (ranges.length === 0) {
          lines.push(`${label} ${fmtHour(GRID_START)}–${fmtHour(GRID_END)}`);
          continue;
        }

        const earliest = Math.min(...ranges.map(r => r.start));
        const latest = Math.max(...ranges.map(r => r.end));
        const closesEarly = earliest <= GRID_START + 0.001;
        const closesLate = latest >= GRID_END - 0.001;

        if (closesEarly && closesLate) lines.push(`${label} closed`);
        else if (closesEarly) lines.push(`${label} ${fmtHour(latest)}–${fmtHour(GRID_END)}`);
        else if (closesLate) lines.push(`${label} ${fmtHour(GRID_START)}–${fmtHour(earliest)}`);
        else lines.push(`${label} ${fmtHour(GRID_START)}–${fmtHour(earliest)}, ${fmtHour(latest)}–${fmtHour(GRID_END)}`);
      }

      container.innerHTML = '<p class="book-cta-eyebrow weekly-hours-eyebrow">Hours</p><div class="weekly-hours-grid">' + lines.map(l => `<span>${l}</span>`).join('') + '</div>';
    }

    const calendar = new FullCalendar.Calendar(calEl, {
      initialView: 'timeGridWeek',
      // PLACEHOLDER — generate at console.cloud.google.com:
      //   1. New Project   2. Enable Google Calendar API
      //   3. Credentials → Create API key
      //   4. Restrict it: HTTP referrer (your domain) + Calendar API only
      // A restricted client-side key is safe to commit; an unrestricted one is not.
      googleCalendarApiKey: 'AIzaSyDpmYnOBP6ACcZanpxeBl4tbQWVlmgV07k',
      eventSources: [
        // Google Calendar feed — Yaira's actual bookings (rose-tinted blocks)
        {
          googleCalendarId: '4dc00cf75d57eb30f54fceaee87d4f56a1befc9e79e3b34b62552fa5c8e6c614@group.calendar.google.com',
          googleCalendarApiKey: 'AIzaSyDpmYnOBP6ACcZanpxeBl4tbQWVlmgV07k',
          display: 'background',
          color: 'rgba(193, 66, 103, 0.45)',
        },
      ],
      eventDidMount: function (info) {
        const title = (info.event.title || '').trim().toLowerCase();
        if (title === 'closed') {
          info.el.classList.add('yaira-closed-block');
        }
        if (title !== 'closed' && info.event.start) {
          const fmt = (date) => {
            const h = date.getHours();
            const m = date.getMinutes();
            const hour12 = h === 0 ? 12 : (h > 12 ? h - 12 : h);
            const minStr = m.toString().padStart(2, '0');
            return `${hour12}:${minStr}`;
          };
          const text = info.event.end ? `${fmt(info.event.start)} – ${fmt(info.event.end)}` : fmt(info.event.start);
          info.el.setAttribute('data-start', text);
        }
        if (info.event.start && info.event.end) {
          const fmt = { hour: 'numeric', minute: '2-digit', hour12: true };
          const start = info.event.start.toLocaleTimeString('en-US', fmt).replace(' ', '');
          const end = info.event.end.toLocaleTimeString('en-US', fmt).replace(' ', '');
          info.el.setAttribute('data-time', `${start} – ${end}`);
        }
      },
      headerToolbar: {
        left: 'prev,next',
        center: 'title',
        right: 'today',
      },
      height: 540,
      slotMinTime: '08:00:00',
      slotMaxTime: '21:00:00',
      allDaySlot: false,
      nowIndicator: true,
      firstDay: 1,
      eventDisplay: 'background',
      selectable: false,
      editable: false,
      expandRows: true,
      slotDuration: '01:00:00',
      slotLabelFormat: { hour: 'numeric', hour12: true, meridiem: 'short' },
      dayHeaderFormat: { weekday: 'short', day: 'numeric' },
      dayHeaderContent: function (arg) {
        const date = arg.date;
        const dayOfWeek = date.getDay();
        const hoursByDay = {
          0: 'Closed',
          1: '10:30AM – 8PM',
          2: '12:40PM – 8PM',
          3: '10:30AM – 8PM',
          4: '12:40PM – 8PM',
          5: '8AM – 8PM',
          6: '8AM – 11AM',
        };
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
        const dayNum = date.getDate();
        return {
          html: `
            <div class="fc-day-header-stack">
              <div class="fc-day-header-name">${dayNum} ${dayName}</div>
              <div class="fc-day-header-hours">${hoursByDay[dayOfWeek]}</div>
            </div>
          `,
        };
      },
    });
    calendar.render();
    calendar.on('eventsSet', () => renderWeeklyHours(calendar));
    calendar.on('datesSet', () => renderWeeklyHours(calendar));
  })();

});
