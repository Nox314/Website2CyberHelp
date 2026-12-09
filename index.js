const navToggle = document.querySelector(".nav-toggle");
const navContent = document.querySelector("#primary-navigation");

if (navToggle && navContent) {
    const closeMenu = () => {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation menu");
        navContent.classList.remove("is-open");
    };

    navToggle.addEventListener("click", () => {
        const isOpen = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
        navContent.classList.toggle("is-open", !isOpen);
    });

    navContent.addEventListener("click", (event) => {
        if (event.target.closest(".nav-links a")) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".site-nav")) {
            closeMenu();
        }
    });
}
