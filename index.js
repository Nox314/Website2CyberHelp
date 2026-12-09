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

const lexiconMain = document.querySelector("#lexicon-entries");

if (lexiconMain) {
    const appArticleUrl = "./articles/a/app/";

    Promise.all([
        fetch(`${appArticleUrl}title.txt`).then((response) => {
            if (!response.ok) throw new Error("Could not load the app title.");
            return response.text();
        }),
        fetch(`${appArticleUrl}summary.txt`).then((response) => {
            if (!response.ok) throw new Error("Could not load the app summary.");
            return response.text();
        }),
        fetch(`${appArticleUrl}article.txt`).then((response) => {
            if (!response.ok) throw new Error("Could not load the app article.");
            return response.text();
        })
    ]).then(([title, summary, article]) => {
        const appArticle = document.createElement("article");
        appArticle.className = "lexicon-entry";

        const heading = document.createElement("h2");
        heading.textContent = title.trim();

        const summaryParagraph = document.createElement("p");
        summaryParagraph.className = "lexicon-summary";
        summaryParagraph.textContent = summary.trim();

        appArticle.append(heading, summaryParagraph);

        let section = null;

        article.split("\n").map((line) => line.trim()).filter(Boolean).forEach((line) => {
            const knownHeading = /^(Definition|Term and Origin|Function and Devices|Acquisition and Availability)$/.test(line);

            if (knownHeading) {
                section = document.createElement("section");

                const sectionHeading = document.createElement("h3");
                sectionHeading.textContent = line;
                section.append(sectionHeading);

                appArticle.append(section);
            } else if (line.includes(":")) {
                const [label, ...textParts] = line.split(":");
                const paragraph = document.createElement("p");
                const strong = document.createElement("strong");

                strong.textContent = `${label.trim()}:`;
                paragraph.append(strong, document.createTextNode(` ${textParts.join(":").trim()}`));

                (section || appArticle).append(paragraph);
            } else {
                const paragraph = document.createElement("p");
                paragraph.textContent = line;
                (section || appArticle).append(paragraph);
            }
        });

        lexiconMain.replaceChildren(appArticle);
    }).catch((error) => {
        console.error("Unable to load the app lexicon article:", error);
        lexiconMain.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.className = "lexicon-error";
        errorMessage.textContent = "The app article could not be loaded.";
        lexiconMain.append(errorMessage);
    });
}
