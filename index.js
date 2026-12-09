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

Promise.all([
    fetch("./articles/new/title.txt").then((response) => {
        if (!response.ok) throw new Error("Could not load the article title.");
        return response.text();
    }),
    fetch("./articles/new/description.txt").then((response) => {
        if (!response.ok) throw new Error("Could not load the article description.");
        return response.text();
    })
    ]).then(([title, description]) => {
        document.querySelector("#latest-article-title").textContent = title.trim();
        document.querySelector("#latest-article-description").textContent = description.trim();
    }).catch((error) => {
        console.error("Unable to load the latest article from articles/new/:", error);
        document.querySelector("#latest-article-title").textContent = "Latest article unavailable";
        document.querySelector("#latest-article-description").textContent = "Please try again later.";
});
