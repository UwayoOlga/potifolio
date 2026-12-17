// --- Custom Cursor ---
const cursor = document.querySelector('.custom-cursor');
document.addEventListener('mousemove', (e) => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
});

// Cursor Hover Effects
const interactiveElements = document.querySelectorAll('a, button, .project-block, .skill-card');
interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
});

// --- Magnetic Buttons ---
const magneticBtns = document.querySelectorAll('.btn-magnetic');
magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });

    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0px, 0px)';
    });
});

// --- Scroll Progress Bar ---
const progressBar = document.querySelector('.scroll-progress');
window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    progressBar.style.width = scrolled + "%";
});

// --- Original Logic ---
// Scroll effect for header
const header = document.querySelector('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

// Intersection Observer for highlighting active nav pill link
const observerOptions = {
    threshold: 0,
    rootMargin: '-20% 0px -40% 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            document.body.dataset.theme = entry.target.classList.contains('theme-light') ? 'light' : 'dark';
            const navLink = document.querySelector(`.nav-pill a[href="#${id}"]`);

            if (navLink) {
                document.querySelectorAll('.nav-pill a').forEach(a => a.classList.remove('active'));
                navLink.classList.add('active');
            }
        }
    });
}, observerOptions);

// Track all sections
document.querySelectorAll('section').forEach(section => {
    observer.observe(section);
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();

        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        if (target) {
            window.scrollTo({
                top: target.offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Subtle background glow movement
document.addEventListener('mousemove', (e) => {
    const glows = document.querySelectorAll('.glow-bg');
    const x = (e.clientX / window.innerWidth) * 20 - 10;
    const y = (e.clientY / window.innerHeight) * 20 - 10;

    glows.forEach(glow => {
        glow.style.transform = `translate(${x}px, ${y}px)`;
    });
});

// --- Slideshow ---
function initSlideshow(slideshowEl) {
    const slides = slideshowEl.querySelectorAll('.slide');
    const dots = slideshowEl.querySelectorAll('.dot');
    const prev = slideshowEl.querySelector('.slide-prev');
    const next = slideshowEl.querySelector('.slide-next');
    let current = 0;
    let timer;

    function goTo(index) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + slides.length) % slides.length;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
    }

    function startAuto() {
        timer = setInterval(() => goTo(current + 1), 2000);
    }

    function stopAuto() {
        clearInterval(timer);
    }

    prev.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
    next.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
    });

    slideshowEl.addEventListener('mouseenter', stopAuto);
    slideshowEl.addEventListener('mouseleave', startAuto);

    startAuto();
    return stopAuto;
}

document.querySelectorAll('.slideshow').forEach(initSlideshow);

// --- Project Spotlight Carousel ---
function initProjectCarousel() {
    const carousel = document.querySelector('.projects-carousel');
    if (!carousel) return;

    const viewport = carousel.querySelector('.project-viewport');
    const track = carousel.querySelector('.project-track');
    const cards = Array.from(track.querySelectorAll('.project-block'));
    const previousButton = carousel.querySelector('#project-prev');
    const nextButton = carousel.querySelector('#project-next');
    const rotationButton = carousel.querySelector('#project-rotation-toggle');
    const status = carousel.querySelector('#project-status');
    const detailDialog = document.getElementById('project-detail-dialog');
    const detailBody = document.getElementById('project-detail-body');
    const detailCloseButton = detailDialog.querySelector('.project-detail-close');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!cards.length) return;

    let activeIndex = Math.min(1, cards.length - 1);
    let rotationPaused = reducedMotion.matches;
    let isVisible = false;
    let isHovered = false;
    let isFocused = false;
    let rotationTimer;
    let scrollFrame;
    let detailSlideshowCleanup;
    let lastExpandButton;
    let wasRotationPaused;

    function updateActiveCard(index) {
        activeIndex = index;
        cards.forEach((card, cardIndex) => {
            const isActive = cardIndex === activeIndex;
            card.classList.toggle('is-active', isActive);
            card.setAttribute('aria-current', isActive ? 'true' : 'false');
        });

        const title = cards[activeIndex].querySelector('h2').textContent.trim();
        status.textContent = `Project ${activeIndex + 1} of ${cards.length}: ${title}`;
    }

    function scrollToCard(index, behavior) {
        const wrapped = index < 0 || index >= cards.length;
        const nextIndex = (index + cards.length) % cards.length;
        updateActiveCard(nextIndex);

        const viewportRect = viewport.getBoundingClientRect();
        const cardRect = cards[nextIndex].getBoundingClientRect();
        const cardCenter = cardRect.left + cardRect.width / 2;
        const viewportCenter = viewportRect.left + viewport.clientWidth / 2;

        viewport.scrollTo({
            left: viewport.scrollLeft + cardCenter - viewportCenter,
            behavior: behavior || (wrapped || reducedMotion.matches ? 'auto' : 'smooth')
        });
    }

    function updateRotationButton() {
        rotationButton.textContent = rotationPaused ? 'Resume' : 'Pause';
        rotationButton.setAttribute(
            'aria-label',
            rotationPaused ? 'Resume automatic project rotation' : 'Pause automatic project rotation'
        );
        rotationButton.setAttribute('aria-pressed', String(rotationPaused));
    }

    function updateRotation() {
        clearInterval(rotationTimer);
        if (isVisible && !rotationPaused && !isHovered && !isFocused &&
            !document.hidden && !reducedMotion.matches) {
            rotationTimer = setInterval(() => scrollToCard(activeIndex + 1), 6000);
        }
    }

    function openProjectDetails(card, expandButton) {
        wasRotationPaused = rotationPaused;
        rotationPaused = true;
        updateRotationButton();
        updateRotation();
        lastExpandButton = expandButton;

        const imageClone = card.querySelector('.project-images').cloneNode(true);
        const contentClone = card.querySelector('.project-content').cloneNode(true);
        contentClone.querySelector('.project-expand-button').remove();

        [imageClone, contentClone].forEach((clone) => {
            if (clone.id) clone.removeAttribute('id');
            clone.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'));
        });
        contentClone.querySelector('h2').id = 'project-detail-title';

        const layout = document.createElement('div');
        layout.className = 'project-detail-grid';
        layout.append(imageClone, contentClone);
        detailBody.replaceChildren(layout);

        const slideshow = imageClone.querySelector('.slideshow');
        if (slideshow) detailSlideshowCleanup = initSlideshow(slideshow);

        detailDialog.showModal();
        detailCloseButton.focus();
    }

    function updateCardSizing() {
        const visibleCount = Number.parseInt(
            getComputedStyle(viewport).getPropertyValue('--project-visible-count'),
            10
        ) || 2;
        const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
        const cardWidth = Math.max(260, (viewport.clientWidth - gap * (visibleCount - 1)) / visibleCount);

        track.style.setProperty('--project-card-width', `${cardWidth}px`);
        track.style.setProperty('--project-edge-space', `${Math.max(0, (viewport.clientWidth - cardWidth) / 2)}px`);
        requestAnimationFrame(() => scrollToCard(activeIndex, 'auto'));
    }

    cards.forEach((card, index) => {
        const title = card.querySelector('h2').textContent.trim();
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', 'slide');
        card.setAttribute('aria-label', `${index + 1} of ${cards.length}: ${title}`);

        const expandButton = document.createElement('button');
        expandButton.className = 'project-expand-button';
        expandButton.type = 'button';
        expandButton.textContent = 'More about this project';
        expandButton.setAttribute('aria-haspopup', 'dialog');
        expandButton.setAttribute('aria-controls', 'project-detail-dialog');
        expandButton.addEventListener('click', () => openProjectDetails(card, expandButton));
        card.querySelector('.project-content').append(expandButton);
    });

    viewport.addEventListener('scroll', () => {
        if (scrollFrame) return;

        scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0;
            const viewportRect = viewport.getBoundingClientRect();
            const viewportCenter = viewportRect.left + viewport.clientWidth / 2;
            let nearestIndex = 0;
            let nearestDistance = Infinity;

            cards.forEach((card, index) => {
                const cardRect = card.getBoundingClientRect();
                const distance = Math.abs(cardRect.left + cardRect.width / 2 - viewportCenter);
                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearestIndex = index;
                }
            });

            updateActiveCard(nearestIndex);
        });
    });

    viewport.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            scrollToCard(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
            updateRotation();
        }
    });

    previousButton.addEventListener('click', () => {
        scrollToCard(activeIndex - 1);
        updateRotation();
    });

    nextButton.addEventListener('click', () => {
        scrollToCard(activeIndex + 1);
        updateRotation();
    });

    rotationButton.addEventListener('click', () => {
        rotationPaused = !rotationPaused;
        updateRotationButton();
        updateRotation();
    });

    detailCloseButton.addEventListener('click', () => detailDialog.close());

    detailDialog.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            detailDialog.close();
        }
    });

    detailDialog.addEventListener('click', (event) => {
        if (event.target === detailDialog) detailDialog.close();
    });

    detailDialog.addEventListener('close', () => {
        if (detailSlideshowCleanup) {
            detailSlideshowCleanup();
            detailSlideshowCleanup = null;
        }
        rotationPaused = wasRotationPaused;
        updateRotationButton();
        updateRotation();
        if (lastExpandButton && document.contains(lastExpandButton)) lastExpandButton.focus();
    });

    carousel.addEventListener('pointerenter', () => {
        isHovered = true;
        updateRotation();
    });

    carousel.addEventListener('pointerleave', () => {
        isHovered = false;
        updateRotation();
    });

    carousel.addEventListener('focusin', () => {
        isFocused = true;
        updateRotation();
    });

    carousel.addEventListener('focusout', (event) => {
        if (!carousel.contains(event.relatedTarget)) {
            isFocused = false;
            updateRotation();
        }
    });

    document.addEventListener('visibilitychange', updateRotation);
    window.addEventListener('resize', updateCardSizing);
    reducedMotion.addEventListener('change', (event) => {
        if (event.matches) {
            rotationPaused = true;
            updateRotationButton();
        }
        updateRotation();
    });

    const visibilityObserver = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        updateRotation();
    }, { threshold: 0 });

    updateActiveCard(activeIndex);
    updateRotationButton();
    updateCardSizing();
    visibilityObserver.observe(carousel);
}

initProjectCarousel();

// --- Reveal Animations ---
const revealObserverOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target); // Only reveal once
        }
    });
}, revealObserverOptions);

document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
});


// --- Back to Top Logic ---
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        backToTopBtn.classList.add('visible');
    } else {
        backToTopBtn.classList.remove('visible');
    }
});

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});
