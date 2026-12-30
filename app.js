/* ==========================================================================
   Eyes Flasher — Shared Interactive Enhancements
   - Live Web Serial & HTTPS readiness detection
   - Mobile navbar toggle
   - One-click copy for Wi-Fi SSID / Password / URL
   - Native <dialog> Lightbox for wiring diagrams & preview images
   - Troubleshooting search & category filter
   ========================================================================== */

(() => {
  // 1. Live Web Serial + HTTPS environment check
  const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  const hasSerial = 'serial' in navigator;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const statusPill = document.getElementById('browser-status');
  const compatBanner = document.getElementById('compat-banner');

  if (statusPill) {
    const label = statusPill.querySelector('.status-text');
    if (hasSerial && isSecure && !isMobile) {
      statusPill.classList.add('ok');
      if (label) label.textContent = 'พร้อมแฟลช • Web Serial OK';
    } else if (!isSecure && location.protocol !== 'file:') {
      statusPill.classList.add('warn');
      if (label) label.textContent = 'ต้องเปิดผ่าน HTTPS';
    } else if (isMobile) {
      statusPill.classList.add('warn');
      if (label) label.textContent = 'โหมดอ่านคู่มือ (มือถือ)';
    } else {
      statusPill.classList.add('warn');
      if (label) label.textContent = 'ใช้ Chrome/Edge เพื่อแฟลช';
    }
  }

  if (compatBanner && (!hasSerial || !isSecure || isMobile)) {
    compatBanner.hidden = false;
    const msg = compatBanner.querySelector('.compat-msg');
    if (msg) {
      if (isMobile) {
        msg.textContent = 'คุณกำลังเปิดบนมือถือ — สามารถอ่านคู่มือต่อสายและคัดลอกรหัส Wi-Fi ได้เต็มที่ แต่ตอนแฟลชลงบอร์ดต้องเปิดเว็บนี้ด้วย Chrome หรือ Edge บนคอมพิวเตอร์ครับ';
      } else if (!hasSerial) {
        msg.textContent = 'เบราว์เซอร์นี้ไม่รองรับ Web Serial API (เช่น Safari หรือ Firefox) — กรุณาเปิดด้วย Google Chrome หรือ Microsoft Edge บนคอมพิวเตอร์เพื่อแฟลชลงบอร์ดครับ';
      } else if (!isSecure) {
        msg.textContent = 'หน้าเว็บไม่ได้เปิดผ่าน HTTPS — Web Serial ต้องทำงานบน HTTPS (เช่น GitHub Pages) หรือ localhost เท่านั้นครับ';
      }
    }
  }

  // Diagnostic panel on troubleshoot.html
  const diagBox = document.getElementById('diag-panel');
  if (diagBox) {
    const setDiag = (id, ok, text) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      el.style.color = ok ? 'var(--ok)' : 'var(--warn)';
    };
    setDiag('diag-serial', hasSerial, hasSerial ? 'รองรับ (พร้อมเชื่อมต่อพอร์ต USB)' : 'ไม่รองรับ (กรุณาใช้ Chrome หรือ Edge)');
    setDiag('diag-https', isSecure, isSecure ? `ปลอดภัย (${location.protocol})` : `ไม่รองรับ (${location.protocol}) — ต้องใช้ HTTPS`);
    setDiag('diag-device', !isMobile, !isMobile ? 'คอมพิวเตอร์ (รองรับการแฟลช)' : 'มือถือ/แท็บเล็ต (ใช้อ่านคู่มือได้ แต่แฟลชไม่ได้)');
  }

  // 2. Mobile menu toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // 3. One-click copy buttons
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy') || '';
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      btn.classList.add('copied');
      btn.textContent = 'คัดลอกแล้ว ✓';
      setTimeout(() => {
        btn.classList.remove('copied');
        btn.textContent = orig;
      }, 1600);
    });
  });

  // 4. Native <dialog> Lightbox for zoomable images
  const zoomTriggers = document.querySelectorAll('[data-zoom]');
  if (zoomTriggers.length > 0) {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.innerHTML = `
      <div class="lightbox-bar">
        <span class="lightbox-title">ภาพขยาย</span>
        <button type="button" class="copy-btn lightbox-close" aria-label="ปิดหน้าต่าง">ปิด ✕</button>
      </div>
      <div class="lightbox-body"><img src="" alt=""></div>
    `;
    document.body.appendChild(dialog);

    const lbImg = dialog.querySelector('img');
    const lbTitle = dialog.querySelector('.lightbox-title');
    const lbClose = dialog.querySelector('.lightbox-close');

    zoomTriggers.forEach((el) => {
      el.addEventListener('click', () => {
        const img = el.tagName === 'IMG' ? el : el.querySelector('img');
        if (!img) return;
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        lbTitle.textContent = el.getAttribute('data-caption') || img.alt || 'ภาพขยาย';
        dialog.showModal();
      });
    });

    lbClose.addEventListener('click', () => dialog.close());
    // Light dismiss when clicking backdrop
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // 5. Troubleshooting filter & search
  const searchInput = document.getElementById('faq-search');
  const filterChips = document.querySelectorAll('[data-filter]');
  const faqItems = document.querySelectorAll('[data-category]');

  if (faqItems.length > 0) {
    let activeCat = 'all';

    const applyFilter = () => {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      faqItems.forEach((item) => {
        const cats = (item.getAttribute('data-category') || '').split(' ');
        const text = item.textContent.toLowerCase();
        const matchCat = activeCat === 'all' || cats.includes(activeCat);
        const matchText = !q || text.includes(q);
        item.hidden = !(matchCat && matchText);
      });
    };

    filterChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        filterChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        activeCat = chip.getAttribute('data-filter') || 'all';
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
  }
})();
