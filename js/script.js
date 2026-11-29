// SkyPath Travel - interactivity (vanilla JavaScript)

const $ = (selector) => document.querySelector(selector);

/* ---------- Feature 1: Mobile hamburger menu ---------- */
const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');
const menuIcon = menuToggle.querySelector('i');

function setMenu(isOpen) {
    navLinks.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    menuIcon.classList.toggle('fa-bars', !isOpen);
    menuIcon.classList.toggle('fa-xmark', isOpen);
}

menuToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('active')));
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));

/* ---------- Feature 2: Dark / light mode (saved between visits) ---------- */
const themeToggle = $('#themeToggle');
const themeIcon = themeToggle.querySelector('i');

function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.classList.toggle('fa-moon', !dark);
    themeIcon.classList.toggle('fa-sun', dark);
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('skypath-theme') || 'light'; } catch (error) { /* storage blocked */ }
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('skypath-theme', next); } catch (error) { /* storage blocked */ }
});

/* ---------- Feature 3: Modal popup with dynamic content ---------- */
const modal = $('#modal');
const modalImg = $('#modalImg');
const modalTitle = $('#modalTitle');
const modalText = $('#modalText');
const modalAction = $('#modalAction');
const contactForm = $('#contactForm');
let currentService = '';
let lastFocused = null;

const serviceDetails = {
    'Flight Bookings': 'Tell us where and when you want to fly. We compare routes and fares, then explain your options clearly.',
    'Tour Packages': 'Pick from organized trips with transport, stays and activities planned, or ask us to adjust one.',
    'Hotel Reservations': 'Share your budget and travel style, and we will suggest places to stay that fit.',
    'Visa Assistance': 'We explain the documents each destination asks for and check your application before you submit it.',
    'Custom Itineraries': 'Tell us your interests and dates. We build a day-by-day plan around them.',
    'Travel Support': 'Ask us questions before you go and get help while you are away.'
};

function openModal(card) {
    currentService = card.querySelector('h3').textContent.trim();
    const img = card.querySelector('.service-image img');
    modalImg.src = img.src;
    modalImg.alt = img.alt;
    modalTitle.textContent = currentService;
    modalText.textContent = serviceDetails[currentService] || card.querySelector('.service-content p').textContent;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
}

function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
}

document.querySelectorAll('.service-link').forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        openModal(link.closest('.service-card'));
    });
});

$('#modalClose').addEventListener('click', closeModal);
modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

modalAction.addEventListener('click', () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    const message = $('#message');
    if (!message.value.trim()) message.value = `Hello, I would like to know more about: ${currentService}.`;
    $('#contact').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => message.focus({ preventScroll: true }), 500);
});

/* ---------- Feature 4: Contact form validation ---------- */
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^[+()\d\s-]{7,20}$/;

const rules = {
    name: (v) => (v.length < 2 ? 'Enter your full name.' : ''),
    email: (v) => (emailPattern.test(v) ? '' : 'Enter a valid email, like name@example.com.'),
    phone: (v) => (v === '' || phonePattern.test(v) ? '' : 'Enter a valid phone number, or leave it empty.'),
    'travel-date': (v) => {
        if (v === '') return '';
        const today = new Date().toISOString().split('T')[0];
        return v < today ? 'Choose a date that is today or later.' : '';
    },
    discount: (v) => (v === '' || v.toUpperCase() === 'NEWYEAR20' ? '' : 'This code is not valid. Check it and try again.'),
    message: (v) => (v.length < 10 ? 'Write at least 10 characters about your trip.' : '')
};

// Add an error line under each field we validate (DOM manipulation)
Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    const error = document.createElement('small');
    error.className = 'error';
    error.id = `${id}-error`;
    input.setAttribute('aria-describedby', error.id);
    input.parentElement.appendChild(error);
    input.addEventListener('blur', () => validateField(id));
    input.addEventListener('input', () => { if (input.classList.contains('is-invalid')) validateField(id); });
});

const status = document.createElement('p');
status.className = 'form-status';
status.setAttribute('role', 'status');
status.hidden = true;
contactForm.insertBefore(status, contactForm.querySelector('button[type="submit"]'));

function validateField(id) {
    const input = document.getElementById(id);
    const message = rules[id](input.value.trim());
    document.getElementById(`${id}-error`).textContent = message;
    input.classList.toggle('is-invalid', message !== '');
    input.classList.toggle('is-valid', message === '' && input.value.trim() !== '');
    input.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
}

contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = Object.keys(rules).map(validateField);
    if (results.every(Boolean)) {
        
        const firstName = $('#name').value.trim().split(' ')[0];
        const hasCode = $('#discount').value.trim() !== '';
        status.textContent = `Thank you, ${firstName}! We received your inquiry${hasCode ? ' and your discount code' : ''}, and will reply by email soon.`;
        status.hidden = false;
        contactForm.reset();
        contactForm.querySelectorAll('.is-valid').forEach((el) => el.classList.remove('is-valid'));
    } else {
        status.hidden = true;
        contactForm.querySelector('.is-invalid').focus();
    }
});

/* ---------- Promo modal: New Year discount ---------- */
const promoModal = $('#promoModal');

function openPromo() {
    promoModal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#promoClose').focus();
}

function closePromo() {
    promoModal.hidden = true;
    document.body.style.overflow = '';
    try { sessionStorage.setItem('skypath-promo-seen', 'yes'); } catch (error) { /* storage blocked */ }
}

// Show once per visit, 4 seconds after the page loads
let promoSeen = false;
try { promoSeen = sessionStorage.getItem('skypath-promo-seen') === 'yes'; } catch (error) { /* storage blocked */ }
if (!promoSeen) setTimeout(openPromo, 4000);

$('#promoClose').addEventListener('click', closePromo);
$('#promoSkip').addEventListener('click', closePromo);
promoModal.addEventListener('click', (event) => { if (event.target === promoModal) closePromo(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !promoModal.hidden) closePromo(); });

$('#copyCode').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    try {
        await navigator.clipboard.writeText($('#promoCode').textContent);
        button.textContent = 'Copied!';
    } catch (error) {
        button.textContent = 'Copy failed';
    }
    setTimeout(() => { button.textContent = 'Copy code'; }, 2000);
});

$('#promoClaim').addEventListener('click', () => {
    closePromo();
    $('#discount').value = 'NEWYEAR20';
    validateField('discount');
    $('#contact').scrollIntoView({ behavior: 'smooth' });
});

/* ---------- Feature 5: Dynamic footer year ---------- */
$('#year').textContent = new Date().getFullYear();


