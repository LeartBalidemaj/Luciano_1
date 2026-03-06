/* app.js — Luciano Brand: Full Application Logic
   ─ Custom Cursor        ─ Header Scroll State
   ─ Mega Menu            ─ Mobile Nav
   ─ Language Switcher    ─ AI Concierge
   ─ Collection Filter    ─ Scroll Animations
   ─ Digital Tailor       ─ Mini Calendar
   ─ Toast Notifications
*/

'use strict';

/* ═══════════════════════════════════════════════ UTILS ══ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const id = (i) => document.getElementById(i);
const on = (el, ev, fn) => el && el.addEventListener(ev, fn);

function showToast(msg, duration = 4000) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.innerHTML = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
}

/* ═══════════════════════════════════════════ CUSTOM CURSOR ══ */
(function initCursor() {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');
    if (!cursor || !follower) return;

    let fx = 0, fy = 0, mx = 0, my = 0;

    document.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        cursor.style.left = mx + 'px';
        cursor.style.top = my + 'px';
    });

    const interactables = 'a, button, label, input, [tabindex], .product-card, .sugg-pill, .filter-btn, .style-card';
    document.addEventListener('mouseover', e => {
        if (e.target.closest(interactables)) document.body.classList.add('cursor-hover');
    });
    document.addEventListener('mouseout', e => {
        if (e.target.closest(interactables)) document.body.classList.remove('cursor-hover');
    });

    (function animFollower() {
        fx += (mx - fx) * 0.1;
        fy += (my - fy) * 0.1;
        follower.style.left = fx + 'px';
        follower.style.top = fy + 'px';
        requestAnimationFrame(animFollower);
    })();
})();

/* ═══════════════════════════════════════════ HEADER SCROLL ══ */
(function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

/* ═══════════════════════════════════════════ MEGA MENU ══ */
(function initMegaMenu() {
    const btn = document.getElementById('navCollections');
    const menu = document.getElementById('megaMenu');
    if (!btn || !menu) return;

    let isOpen = false;
    let closeTimer;

    function open() {
        clearTimeout(closeTimer);
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        isOpen = true;
    }
    function close() {
        closeTimer = setTimeout(() => {
            menu.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            isOpen = false;
        }, 150);
    }

    on(btn, 'click', () => isOpen ? close() : open());
    on(btn, 'mouseenter', open);
    on(menu, 'mouseenter', () => clearTimeout(closeTimer));
    on(btn.parentElement, 'mouseleave', close);
    on(menu, 'mouseleave', close);

    /* Close on outside click */
    document.addEventListener('click', e => {
        if (isOpen && !btn.parentElement.contains(e.target)) close();
    });

    /* Mega menu links: scroll to collections with filter */
    $$('.mega-link', menu).forEach(link => {
        on(link, 'click', e => {
            const filter = link.getAttribute('data-filter');
            if (filter) {
                setTimeout(() => {
                    applyFilter(filter);
                }, 300);
            }
            close();
        });
    });
})();

/* ═══════════════════════════════════════════ MOBILE NAV ══ */
(function initMobileNav() {
    const btn = document.getElementById('hamburgerBtn');
    const nav = document.getElementById('mobileNav');
    if (!btn || !nav) return;

    let isOpen = false;
    function toggle() {
        isOpen = !isOpen;
        btn.classList.toggle('open', isOpen);
        nav.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    }
    on(btn, 'click', toggle);

    /* Close on link click */
    $$('a, button:not(.mobile-cat-toggle)', nav).forEach(el => {
        on(el, 'click', () => { if (isOpen) toggle(); });
    });

    /* Mobile category expand */
    $$('.mobile-cat-toggle', nav).forEach(t => {
        on(t, 'click', () => {
            const sub = t.nextElementSibling;
            if (!sub) return;
            const hidden = sub.hidden;
            sub.hidden = !hidden;
            t.querySelector('span').textContent = hidden ? '−' : '+';
        });
    });
})();

/* ═══════════════════════════════════════════ LANGUAGE SWITCHER ══ */
(function initLangSwitcher() {
    const btns = $$('.lang-btn');
    btns.forEach(btn => {
        on(btn, 'click', () => {
            const lang = btn.getAttribute('data-lang');
            btns.forEach(b => {
                b.classList.toggle('active', b === btn);
                b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
            });
            applyTranslations(lang);
            renderProducts(window._currentFilter || 'all');
            updateCalendarLocale();
            if (window.updateChatLocale) window.updateChatLocale();
        });
    });
})();

/* ═══════════════════════════════════════════ AI CONCIERGE CHAT ══ */
(function initChatConcierge() {
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const chatSendBtn = document.getElementById('chatSendBtn');
    const chatSuggestions = document.getElementById('chatSuggestions');
    if (!chatMessages) return;

    /* ── Time-of-day greeting helper ── */
    function getTimeGreeting() {
        const h = new Date().getHours();
        const lang = window.currentLang;
        if (lang === 'it') {
            if (h < 12) return 'Buongiorno';
            if (h < 18) return 'Buon pomeriggio';
            return 'Buonasera';
        } else if (lang === 'en') {
            if (h < 12) return 'Good morning';
            if (h < 18) return 'Good afternoon';
            return 'Good evening';
        } else {
            if (h < 12) return 'Mirëmëngjes';
            if (h < 18) return 'Mirëdita';
            return 'Mirëmbrëma';
        }
    }

    /* ── AI Engine Configuration ── */
    window._aiContext = null;

    const AI_CONFIG = {
        intents: [
            {
                id: 'greeting',
                match: [/^(hi|hello|hey|pirë|pire|përsh|persh|salve|ciao|buongiorno|allo|salam|ola|hola)/i],
                responseKey: 'ai.greeting',
                suggestions: ['sugg.tuxedo', 'sugg.suit', 'sugg.prices']
            },
            {
                id: 'thanks',
                match: [/falemnderit|thanks|thank you|grazie|arriverderci|mirupafshim|bye/i],
                responseKey: 'ai.thanksResp',
                suggestions: ['sugg.back', 'sugg.book']
            },
            {
                id: 'prices',
                match: [/çmim|cmim|kushton|sa |price|cost|how much|quanto|prezzo/i],
                responseKey: 'ai.pricesResp',
                suggestions: ['sugg.book', 'sugg.location']
            },
            {
                id: 'shoes',
                match: [/shoes|kepuc|këpucë|scarpe|derby|oxford|monk/i],
                responseKey: 'ai.shoesResp',
                suggestions: ['sugg.prices', 'sugg.book'],
                navigate: { target: '#collections', filter: 'shoes' }
            },
            {
                id: 'blazers',
                match: [/blazer|xhaketë|xhakete|sport|giacca sport/i],
                responseKey: 'ai.blazersResp',
                suggestions: ['sugg.prices', 'sugg.suit'],
                navigate: { target: '#collections', filter: 'blazers' }
            },
            {
                id: 'jackets',
                match: [/jacket|xhaket|coat|pallto|parka|outerwear/i],
                responseKey: 'ai.jacketsResp',
                suggestions: ['sugg.prices', 'sugg.location'],
                navigate: { target: '#collections', filter: 'jackets' }
            },
            {
                id: 'tuxedo',
                match: [/tux|smok|smoking|dasëm|dasem|matrimon|wedding/i],
                responseKey: 'ai.tuxedoResp',
                suggestions: ['sugg.prices', 'sugg.book'],
                navigate: { target: '#collections', filter: 'tuxedos' }
            },
            {
                id: 'suit',
                match: [/suit|abito|kostum|biznesi|lavoro|business|palazzo/i],
                responseKey: 'ai.suitResp',
                suggestions: ['sugg.prices', 'sugg.location'],
                navigate: { target: '#collections', filter: 'suits' }
            },
            {
                id: 'tailor',
                match: [/matjet|misure|measurement|tailor|sarto|digi|masë|mase|vete|veten/i],
                responseKey: 'ai.tailorResp',
                suggestions: ['sugg.book', 'sugg.location'],
                navigate: { target: '#tailor' }
            },
            {
                id: 'fabrics',
                match: [/stof|fabric|material|lesh|wool|seta|silk|cashmere|zegna|loro piana/i],
                responseKey: 'ai.fabricsResp',
                suggestions: ['sugg.location', 'sugg.book'],
                navigate: { target: '.editorial-intro' }
            },
            {
                id: 'location',
                match: [/ku ndodhesh|vendi|lokacion|location|where|dove|indiriz|address|atje/i],
                responseKey: 'ai.locationResp',
                suggestions: ['sugg.book', 'sugg.back'],
                navigate: { target: '#contact' }
            },
            {
                id: 'appointment',
                match: [/rezerv|takim|book|appoint|prenot|visit|vizit/i],
                responseKey: 'ai.appointmentResp',
                suggestions: ['sugg.location', 'sugg.back'],
                navigate: { target: '#appointments' }
            },
            {
                id: 'date',
                match: [/data|data sot|dita|dite|qfare dite|what day|what date|che giorno/i],
                responseKey: 'ai.dateResp',
                suggestions: ['sugg.book', 'sugg.back']
            }
        ]
    };

    /* ── AI Response Engine ── */
    function getAIResponse(query) {
        const lq = query.toLowerCase();
        const lang = window.currentLang;

        let foundIntent = AI_CONFIG.intents.find(intent =>
            intent.match.some(regex => regex.test(lq))
        );

        /* Fix: If the query mentions a specific category, update context IMMEDIATELY 
           to avoid sticking to an old context (e.g. asking for shoes price after tuxedo) */
        const categories = ['shoes', 'blazers', 'jackets', 'tuxedo', 'suit', 'tailor', 'fabrics'];
        categories.forEach(catId => {
            const catIntent = AI_CONFIG.intents.find(i => i.id === catId);
            if (catIntent && catIntent.match.some(regex => regex.test(lq))) {
                window._aiContext = catId;
            }
        });

        /* Contextual refinement */
        if (foundIntent && foundIntent.id === 'prices' && window._aiContext) {
            if (window._aiContext === 'tuxedo') {
                const text = lang === 'it' ? "I nostri smoking partono da €1.800. Ogni pezzo include seta pura e rifiniture a mano." :
                    lang === 'en' ? "Our tuxedos start at €1,800. Every piece includes pure silk and hand-finishing." :
                        "Tuxedo-t tanë fillojnë nga €1.800. Çdo copë përfshin mëndafsh të pastër dhe punim dore.";
                return { text, suggestions: ['sugg.book', 'sugg.location'] };
            }
            if (window._aiContext === 'suit') {
                const text = lang === 'it' ? "Un abito completo parte da €1.200. Utilizziamo i migliori tessuti Loro Piana e Zegna." :
                    lang === 'en' ? "A full suit starts at €1,200. We use the finest Loro Piana and Zegna fabrics." :
                        "Një kostum i plotë fillon nga €1.200. Përdorim pëlhurat më të mira Loro Piana dhe Zegna.";
                return { text, suggestions: ['sugg.book', 'sugg.location'] };
            }
        }

        if (!foundIntent) {
            return {
                text: t('ai.defaultResp'),
                suggestions: ['sugg.tuxedo', 'sugg.suit', 'sugg.location']
            };
        }

        /* Update context */
        if (['tuxedo', 'suit', 'tailor', 'fabrics'].includes(foundIntent.id)) {
            window._aiContext = foundIntent.id;
        }

        let responseText = t(foundIntent.responseKey);

        /* Special logic for dynamic date */
        if (foundIntent.id === 'date') {
            const now = new Date();
            const days = {
                sq: ['E Diel', 'E Hënë', 'E Martë', 'E Mërkurë', 'E Enjte', 'E Premte', 'E Shtunë'],
                en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                it: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato']
            };
            const currentDay = days[lang][now.getDay()];
            const currentDate = now.toLocaleDateString(lang === 'sq' ? 'sq-AL' : lang === 'it' ? 'it-IT' : 'en-US');

            if (lang === 'it') responseText = `Oggi è ${currentDay}, ${currentDate}.`;
            else if (lang === 'en') responseText = `Today is ${currentDay}, ${currentDate}.`;
            else responseText = `Sot është ${currentDay}, ${currentDate}.`;
        }

        /* Special logic for product categories */
        if (foundIntent.id === 'suit' || foundIntent.id === 'tuxedo') {
            const category = foundIntent.id === 'tuxedo' ? 'tuxedos' : 'suits';
            const products = window.LUCIANO_PRODUCTS.filter(p => p.category === category).slice(0, 2);
            if (products.length > 0) {
                const prodNames = products.map(p => p.nameKey).join(' & ');
                const extra = lang === 'it' ? `\n\nVi consiglio di guardare: ${prodNames}.` :
                    lang === 'en' ? `\n\nI recommend looking at: ${prodNames}.` :
                        `\n\nJu rekomandoj të shihni: ${prodNames}.`;
                responseText += extra;
            }
        }

        return {
            text: responseText,
            suggestions: foundIntent.suggestions,
            navigate: foundIntent.navigate
        };
    }

    /* ── Dynamic Suggestion Pills ── */
    function updateSuggestions(suggestionKeys) {
        if (!chatSuggestions) return;
        chatSuggestions.innerHTML = '';

        suggestionKeys.forEach(key => {
            const lang = window.currentLang;
            const label = t(key);
            const pill = document.createElement('button');
            pill.className = 'sugg-pill';
            pill.textContent = label;

            /* Map suggestion key to a query if needed, or just use the label */
            pill.setAttribute('data-query-' + lang, label);

            on(pill, 'click', () => sendMessage(label));
            chatSuggestions.appendChild(pill);
        });
    }

    /* ── Message rendering ── */
    function addMessage(text, role /* 'ai' | 'user' */) {
        const msgEl = document.createElement('div');
        msgEl.className = `chat-msg ${role}-msg`;

        const avatarEl = document.createElement('div');
        avatarEl.className = 'chat-msg-avatar';
        avatarEl.textContent = role === 'ai' ? t('ai.botInitial') : t('ai.userInitial');

        const bubbleEl = document.createElement('div');
        bubbleEl.className = 'chat-msg-bubble';
        bubbleEl.textContent = text;

        msgEl.appendChild(avatarEl);
        msgEl.appendChild(bubbleEl);
        chatMessages.appendChild(msgEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return bubbleEl;
    }

    function showTyping() {
        const typingEl = document.createElement('div');
        typingEl.className = 'chat-msg ai-msg';
        typingEl.id = 'chatTyping';
        typingEl.innerHTML = `
          <div class="chat-msg-avatar">${t('ai.botInitial')}</div>
          <div class="chat-typing"><span></span><span></span><span></span></div>
        `;
        chatMessages.appendChild(typingEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return typingEl;
    }

    function removeTyping() {
        const el = document.getElementById('chatTyping');
        if (el) el.remove();
    }

    /* ── Typewriter effect ── */
    function typewriterBubble(bubble, text, delay = 14) {
        bubble.textContent = '';
        let i = 0;
        const iv = setInterval(() => {
            bubble.textContent += text[i] || '';
            i++;
            chatMessages.scrollTop = chatMessages.scrollHeight;
            if (i >= text.length) clearInterval(iv);
        }, delay);
    }

    /* ── Send message flow ── */
    function sendMessage(query) {
        query = query.trim();
        if (!query) return;

        addMessage(query, 'user');
        if (chatInput) chatInput.value = '';

        const typing = showTyping();
        const delay = 600 + Math.random() * 500;

        setTimeout(() => {
            removeTyping();
            const response = getAIResponse(query);
            const bubble = addMessage('', 'ai');
            typewriterBubble(bubble, response.text);
            updateSuggestions(response.suggestions);

            /* Execution of Navigation Action */
            if (response.navigate) {
                setTimeout(() => {
                    const { target, filter } = response.navigate;
                    const el = document.querySelector(target);
                    if (el) {
                        /* Scroll to target */
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });

                        /* Apply category filter if applicable */
                        if (filter && typeof renderProducts === 'function') {
                            /* Update UI buttons manually as well */
                            $$('.filter-btn').forEach(btn => {
                                const active = btn.getAttribute('data-filter') === filter;
                                btn.classList.toggle('active', active);
                            });
                            renderProducts(filter);
                        }
                    }
                }, 2000); // Wait for user to read
            }
        }, delay);
    }

    on(chatSendBtn, 'click', () => sendMessage(chatInput ? chatInput.value : ''));
    on(chatInput, 'keydown', e => {
        if (e.key === 'Enter') sendMessage(chatInput.value);
    });

    /* ── Initial welcome message ── */
    function showWelcome() {
        const greeting = getTimeGreeting();
        const lang = window.currentLang;
        const welcomes = {
            sq: `${greeting}! 🎩 Unë jam asistenti personal i Luciano Alta Sartoria. Pyesni çfarë doni — produkte, çmime, matje, ose thjesht bisedë.`,
            en: `${greeting}! 🎩 I am the personal assistant of Luciano Alta Sartoria. Ask me anything — products, pricing, measurements, or simply a conversation.`,
            it: `${greeting}! 🎩 Sono l'assistente personale di Luciano Alta Sartoria. Chiedetemi qualsiasi cosa — prodotti, prezzi, misure o semplicemente una conversazione.`,
        };
        const bubble = addMessage('', 'ai');
        typewriterBubble(bubble, welcomes[lang] || welcomes.sq, 10);
        updateSuggestions(['sugg.tuxedo', 'sugg.suit', 'sugg.fabrics']);
    }

    /* ── Locale Change Handler ── */
    window.updateChatLocale = function () {
        chatMessages.innerHTML = ''; // Clear for fresh start in new lang
        window._aiContext = null;   // Reset context
        showWelcome();
    }

    /* Delay so translations are applied first */
    setTimeout(showWelcome, 400);
})();

/* ═══════════════════════════════════════════ PRODUCT MODAL ══ */
(function initProductModal() {
    const modal = id('productModal');
    const closeBtn = id('modalClose');
    const backdrop = id('modalBackdrop');

    if (!modal) return;

    window.openProductModal = function (p) {
        id('modalImg').src = p.img;
        id('modalTitle').textContent = p.nameKey;
        id('modalPrice').textContent = p.price;
        id('modalCat').textContent = getCategoryLabel(p.category);

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    };

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    on(closeBtn, 'click', closeModal);
    on(backdrop, 'click', closeModal);
    // Close modal if user clicks the button inside
    on(id('modalBookBtn'), 'click', closeModal);

    on(document, 'keydown', e => {
        if (e.key === 'Escape') closeModal();
    });
})();

/* ═══════════════════════════════════════════ COLLECTION FILTER ══ */
window._currentFilter = 'all';

function applyFilter(filter) {
    window._currentFilter = filter;
    $$('.filter-btn').forEach(b => {
        const isActive = b.getAttribute('data-filter') === filter;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive);
    });
    renderProducts(filter);
}

(function initCollections() {
    renderProducts('all');
    $$('.filter-btn').forEach(btn => {
        on(btn, 'click', () => applyFilter(btn.getAttribute('data-filter')));
    });
})();

/* ═══════════════════════════════════════════ SCROLL ANIMATIONS ══ */
(function initScrollAnimations() {
    const observer = new IntersectionObserver(
        entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        }),
        { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    /* Animate sections on scroll */
    const targets = [
        '.editorial-text',
        '.editorial-image-pair',
        '.collections-title-wrap',
        '.collections-filter',
        '.tailor-intro',
        '.tailor-form-wrap',
        '.appt-text',
        '.appt-calendar-wrap',
        '.about-image',
        '.about-text',
        '.contact-left',
        '.contact-right',
    ];

    targets.forEach(sel => {
        const el = document.querySelector(sel);
        if (el) {
            el.classList.add('animate-in');
            observer.observe(el);
        }
    });
})();

/* ═══════════════════════════════════════════ DIGITAL TAILOR ══ */
(function initTailor() {
    const step1 = document.getElementById('tailorStep1');
    const step2 = document.getElementById('tailorStep2');
    const step3 = document.getElementById('tailorStep3');
    if (!step1) return;

    const stepEls = $$('.step');
    function setStep(n) {
        [step1, step2, step3].forEach((s, i) => s.classList.toggle('hidden', i + 1 !== n));
        stepEls.forEach((el, i) => {
            el.classList.toggle('active', i + 1 === n);
            el.classList.toggle('completed', i + 1 < n);
        });
    }

    on(document.getElementById('nextToStep2'), 'click', () => {
        setStep(2);
    });
    on(document.getElementById('backToStep1'), 'click', () => {
        setStep(1);
    });
    on(document.getElementById('nextToStep3'), 'click', () => {
        buildConfirmation();
        setStep(3);
    });

    function buildConfirmation() {
        const fields = [
            { id: 'measNeck', labelKey: 'meas.neck' },
            { id: 'measChest', labelKey: 'meas.chest' },
            { id: 'measWaist', labelKey: 'meas.waist' },
            { id: 'measShoulders', labelKey: 'meas.shoulders' },
            { id: 'measArms', labelKey: 'meas.arms' },
            { id: 'measHeight', labelKey: 'meas.height' },
        ];

        const container = document.getElementById('confirmMeasurements');
        container.innerHTML = fields.map(f => {
            const val = document.getElementById(f.id)?.value || '—';
            const unit = f.id === 'measHeight' ? 'cm' : 'cm';
            return `<div class="conf-item">
        <span class="conf-label">${t(f.labelKey)}</span>
        <span class="conf-val">${val}<small style="font-size:0.6em;color:var(--warm-gray);margin-left:3px">${unit}</small></span>
      </div>`;
        }).join('');

        const fitEl = document.querySelector('input[name="fitStyle"]:checked');
        const fit = fitEl ? fitEl.value : 'classic';
        const neck = parseFloat(document.getElementById('measNeck')?.value || 0);
        const chest = parseFloat(document.getElementById('measChest')?.value || 0);

        let sizeSuggestion = '';
        if (chest > 0) {
            if (chest < 88) sizeSuggestion = 'S (44 IT)';
            else if (chest < 96) sizeSuggestion = 'M (46-48 IT)';
            else if (chest < 104) sizeSuggestion = 'L (50 IT)';
            else if (chest < 112) sizeSuggestion = 'XL (52 IT)';
            else sizeSuggestion = 'XXL (54+ IT)';
        }

        const aiNote = document.getElementById('confirmAiNote');
        const fitLabels = { slim: t('style.slim'), classic: t('style.classic'), relaxed: t('style.relaxed') };

        if (window.currentLang === 'it') {
            aiNote.textContent = sizeSuggestion
                ? `In base alle vostre misure, raccomandiamo la taglia ${sizeSuggestion} in stile ${fitLabels[fit]}. Il nostro sarto può effettuare le modifiche necessarie per una vestibilità perfetta.`
                : `Il vostro profilo è stato registrato. Il nostro sarto vi contatterà per confermare la vestibilità ideale.`;
        } else if (window.currentLang === 'en') {
            aiNote.textContent = sizeSuggestion
                ? `Based on your measurements, we recommend size ${sizeSuggestion} in ${fitLabels[fit]} style. Our tailor will refine the fit to perfection.`
                : `Your profile has been recorded. Our tailor will contact you to confirm the ideal fit.`;
        } else {
            aiNote.textContent = sizeSuggestion
                ? `Bazuar në matjet tuaja, rekomandojmë madhësinë ${sizeSuggestion} në stil ${fitLabels[fit]}. Rrobaqepësi ynë do të bëjë ndryshimet e nevojshme për një fit perfekt.`
                : `Profili juaj është regjistruar. Rrobaqepësi ynë do t'ju kontaktojë për të konfirmuar fitin ideal.`;
        }
    }

    on(document.getElementById('saveProfileBtn'), 'click', () => {
        showToast(`<span class="toast-accent">✦</span> ${window.currentLang === 'it' ? 'Profilo salvato. Vi contatteremo presto.' :
            window.currentLang === 'en' ? 'Profile saved. We will be in touch shortly.' :
                'Profili u ruajt. Do t\'ju kontaktojmë së shpejti.'
            }`);
    });
})();

/* ═══════════════════════════════════════════ MINI CALENDAR ══ */
let calYear, calMonth, calSelectedDate = null, calSelectedSlot = null;

const timeSlots = ['09:30', '10:15', '11:00', '11:45', '14:00', '14:45', '15:30', '16:15'];

const monthNames = {
    sq: ['Janar', 'Shkurt', 'Mars', 'Prill', 'Maj', 'Qershor', 'Korrik', 'Gusht', 'Shtator', 'Tetor', 'Nëntor', 'Dhjetor'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    it: ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'],
};

function updateCalendarLocale() { renderCalendar(calYear, calMonth); }

function renderCalendar(year, month) {
    calYear = year; calMonth = month;
    const lang = window.currentLang;

    const monthYearEl = document.getElementById('calMonthYear');
    if (monthYearEl) monthYearEl.textContent = `${monthNames[lang][month]} ${year}`;

    const daysEl = document.getElementById('calDays');
    if (!daysEl) return;
    daysEl.innerHTML = '';

    const firstDay = new Date(year, month, 1).getDay(); /* 0=Sun */
    const mondayFirst = (firstDay + 6) % 7; /* convert to Mon=0 */
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    /* Empty cells */
    for (let i = 0; i < mondayFirst; i++) {
        const e = document.createElement('div');
        e.className = 'cal-day cal-empty';
        daysEl.appendChild(e);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(year, month, d);
        const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const isSunday = date.getDay() === 0;
        const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
        const isSelected = calSelectedDate &&
            calSelectedDate.d === d && calSelectedDate.m === month && calSelectedDate.y === year;

        const el = document.createElement('div');
        el.className = 'cal-day';
        el.textContent = d;
        if (isPast || isSunday) el.classList.add('cal-past');
        if (isToday) el.classList.add('today');
        if (isSelected) el.classList.add('selected');
        if (!isPast && !isSunday && d % 3 !== 0) el.classList.add('has-slot'); /* mock availability */

        if (!isPast && !isSunday) {
            el.setAttribute('role', 'gridcell');
            el.setAttribute('aria-label', `${d} ${monthNames[lang][month]}`);
            el.setAttribute('tabindex', '0');
            on(el, 'click', () => selectDate(d, month, year));
            on(el, 'keydown', e => { if (e.key === 'Enter') selectDate(d, month, year); });
        }

        daysEl.appendChild(el);
    }
}

function selectDate(d, m, y) {
    calSelectedDate = { d, m, y };
    renderCalendar(y, m);
    renderTimeslots();
}

function renderTimeslots() {
    const el = document.getElementById('calTimeslots');
    if (!el) return;
    el.innerHTML = '';
    timeSlots.forEach(slot => {
        const btn = document.createElement('button');
        btn.className = 'timeslot-btn' + (calSelectedSlot === slot ? ' selected' : '');
        btn.textContent = slot;
        on(btn, 'click', () => {
            calSelectedSlot = slot;
            $$('.timeslot-btn', el).forEach(b => b.classList.toggle('selected', b.textContent === slot));
        });
        el.appendChild(btn);
    });
}

(function initCalendar() {
    const now = new Date();
    renderCalendar(now.getFullYear(), now.getMonth());

    on(document.getElementById('calPrev'), 'click', () => {
        let m = calMonth - 1, y = calYear;
        if (m < 0) { m = 11; y--; }
        renderCalendar(y, m);
    });
    on(document.getElementById('calNext'), 'click', () => {
        let m = calMonth + 1, y = calYear;
        if (m > 11) { m = 0; y++; }
        renderCalendar(y, m);
    });
})();

/* ═══════════════════════════════════════════ APPOINTMENT FORM ══ */
(function initAppointment() {
    on(document.getElementById('apptSubmit'), 'click', () => {
        const name = document.getElementById('apptName')?.value.trim();
        const email = document.getElementById('apptEmail')?.value.trim();

        if (!name || !email) {
            showToast(
                window.currentLang === 'it' ? 'Compilate tutti i campi obbligatori.' :
                    window.currentLang === 'en' ? 'Please fill in all required fields.' :
                        'Ju lutem plotësoni të gjitha fushat e detyrueshme.'
            );
            return;
        }
        if (!calSelectedDate || !calSelectedSlot) {
            showToast(
                window.currentLang === 'it' ? 'Selezionate una data e un orario.' :
                    window.currentLang === 'en' ? 'Please select a date and time slot.' :
                        'Ju lutem zgjidhni një datë dhe orar.'
            );
            return;
        }

        const lang = window.currentLang;
        const dateStr = `${calSelectedDate.d} ${monthNames[lang][calSelectedDate.m]} ${calSelectedDate.y}`;

        showToast(
            lang === 'it' ? `<span class="toast-accent">✦</span> Appuntamento confermato per il <strong>${dateStr}</strong> alle <strong>${calSelectedSlot}</strong>.` :
                lang === 'en' ? `<span class="toast-accent">✦</span> Appointment confirmed for <strong>${dateStr}</strong> at <strong>${calSelectedSlot}</strong>.` :
                    `<span class="toast-accent">✦</span> Takimi u konfirmua për <strong>${dateStr}</strong> në orën <strong>${calSelectedSlot}</strong>.`,
            6000
        );

        ['apptName', 'apptEmail', 'apptPhone'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        calSelectedDate = null;
        calSelectedSlot = null;
        renderCalendar(calYear, calMonth);
        document.getElementById('calTimeslots').innerHTML = '';
    });
})();

/* ═══════════════════════════════════════════ SMOOTH NAV LINKS ══ */
(function initSmoothLinks() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        on(link, 'click', e => {
            const id = link.getAttribute('href').slice(1);
            const target = document.getElementById(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
})();

/* ═══════════════════════════════════════════ INITIAL RENDER ══ */
document.addEventListener('DOMContentLoaded', () => {
    applyTranslations('sq');
});
