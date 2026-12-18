// Navigation shadow on scroll
const header = document.querySelector("header");

function handleScroll() {
    header.classList.toggle("scrolled", window.scrollY > 10);
}

window.addEventListener("scroll", handleScroll, {
    passive: true
});

handleScroll();

// Active navigation highlighting

const navLinks = document.querySelectorAll('nav a[href^="#"]');

const sections = Array.from(navLinks).map(link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
})).filter(item => item.section);

function updateActiveLink() {
    let current = sections[0];

    const offset = header.offsetHeight + 50;

    sections.forEach(item => {
        const position = item.section.getBoundingClientRect();

        if (position.top <= offset) {
            current = item;
        }
    });

    // Handle sections near the bottom of the page
    const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5;

    if (atBottom) {
        const selected = sections.find(item =>
            item.link.hash === window.location.hash &&
            item.section.getBoundingClientRect().top >=
            header.offsetHeight - 5
        );

        current = selected || sections[sections.length - 1];
    }

    navLinks.forEach(link => {
        const isActive = link === current?.link;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("scroll", updateActiveLink, {
    passive: true
});

window.addEventListener("resize", updateActiveLink);
window.addEventListener("hashchange", updateActiveLink);
window.addEventListener("load", updateActiveLink);

updateActiveLink();


// =========================================
// SCROLL REVEAL ANIMATIONS
// =========================================

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.15
        }
    );

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}
// ============================================
// PROJECT GALLERY AND LIGHTBOX
// ============================================

let projectCards = setupGEFilters(cards => {
    projectCards = cards;
});
const lightbox = document.getElementById("projectLightbox");

const lightboxImage = document.getElementById("lightboxImage");

const lightboxTitle = document.getElementById("lightboxTitle");

const lightboxCounter = document.getElementById("lightboxCounter");

const closeLightboxBtn = document.querySelector(".lightbox-close");

const previousProjectBtn = document.querySelector(".lightbox-prev");

const nextProjectBtn = document.querySelector(".lightbox-next");

let currentProject = 0;


// ============================================
// DISPLAY SELECTED PROJECT
// ============================================

function displayProject(index) {

    if (!projectCards.length) return;

    currentProject =
        (index + projectCards.length) % projectCards.length;

    const selectedProject = projectCards[currentProject];

    const selectedImage = selectedProject.querySelector("img");

    // Update photograph

    lightboxImage.src = selectedImage.src;

    lightboxImage.alt = selectedImage.alt;

    // Update project title

    lightboxTitle.textContent = selectedProject.dataset.title;

    // Update image counter

    lightboxCounter.textContent =
        (currentProject + 1) + " / " + projectCards.length;

    // Restart image animation

    lightboxImage.classList.remove("image-enter");

    void lightboxImage.offsetWidth;

    lightboxImage.classList.add("image-enter");

}


// ============================================
// OPEN LIGHTBOX
// ============================================

function openLightbox(index) {

    displayProject(index);

    lightbox.showModal();

    document.body.classList.add("lightbox-open");

}


// ============================================
// CLOSE LIGHTBOX
// ============================================

function closeLightbox() {

    lightbox.close();

}

lightbox.addEventListener("close", () => {

    document.body.classList.remove("lightbox-open");

});


// ============================================
// PROJECT CLICK EVENTS
// ============================================

projectCards.forEach(card => {

    card.addEventListener("click", () => {

        const index = projectCards.indexOf(card);

        if (index !== -1) {
            openLightbox(index);
        }

    });

});

// ============================================
// PREVIOUS AND NEXT BUTTONS
// ============================================

nextProjectBtn.addEventListener("click", () => {

    displayProject(currentProject + 1);

});

previousProjectBtn.addEventListener("click", () => {

    displayProject(currentProject - 1);

});

closeLightboxBtn.addEventListener("click", closeLightbox);


// ============================================
// CLICK OUTSIDE IMAGE TO CLOSE
// ============================================

lightbox.addEventListener("click", (event) => {

    if (
        event.target === lightbox ||
        event.target.classList.contains("lightbox-container")
    ) {

        closeLightbox();

    }

});


// ============================================
// KEYBOARD NAVIGATION
// ============================================

document.addEventListener("keydown", (event) => {

    if (!lightbox.open) return;

    if (event.key === "ArrowRight") {

        event.preventDefault();

        displayProject(currentProject + 1);

    }

    if (event.key === "ArrowLeft") {

        event.preventDefault();

        displayProject(currentProject - 1);

    }

});

// Escape is handled automatically by the native dialog.


// ============================================
// MOBILE SWIPE NAVIGATION
// ============================================

let touchStartX = 0;
let touchStartY = 0;

lightboxImage.addEventListener("touchstart", (event) => {

    touchStartX = event.changedTouches[0].screenX;

    touchStartY = event.changedTouches[0].screenY;

}, { passive: true });

lightboxImage.addEventListener("touchend", (event) => {

    const touchEndX = event.changedTouches[0].screenX;

    const touchEndY = event.changedTouches[0].screenY;

    const horizontalDistance = touchStartX - touchEndX;

    const verticalDistance = touchStartY - touchEndY;

    if (
        Math.abs(horizontalDistance) > 50 &&
        Math.abs(horizontalDistance) > Math.abs(verticalDistance)
    ) {

        if (horizontalDistance > 0) {

            displayProject(currentProject + 1);

        } else {

            displayProject(currentProject - 1);

        }

    }

}, { passive: true });