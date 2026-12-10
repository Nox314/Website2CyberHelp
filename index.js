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

const latestArticle = document.querySelector(".latest-article");
const latestArticleDismiss = document.querySelector(".latest-article-dismiss");

if (latestArticle && latestArticleDismiss) {
    latestArticleDismiss.addEventListener("click", () => {
        latestArticle.remove();
    });
}

if (document.querySelector("#latest-article-title")) {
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
}

const lexiconMain = document.querySelector("#lexicon-entries");

if (lexiconMain) {
    const lexiconArticles = [
        { name: "app", url: "./articles/a/app/", hasSummary: true },
        { name: "ai", url: "./articles/a/ai/", hasSummary: true }
    ];

    const fetchText = (url, description) => fetch(url).then((response) => {
        if (!response.ok) throw new Error(`Could not load the ${description}.`);
        return response.text();
    });

    Promise.all(lexiconArticles.map(async ({ name, url, hasSummary }) => {
        const requests = [
            fetchText(`${url}title.txt`, `${name} title`),
            fetchText(`${url}article.txt`, `${name} article`)
        ];

        if (hasSummary) {
            requests.push(fetchText(`${url}summary.txt`, `${name} summary`));
        }

        const [title, article, summary] = await Promise.all(requests);
        return { name, title, article, summary };
    })).then((entries) => {
        const headingLabels = new Map([
            ["definition", "Definition"],
            ["term and origin", "Term and Origin"],
            ["function and devices", "Function and Devices"],
            ["acquisition and availability", "Acquisition and Availability"],
            ["procurement and availability", "Acquisition and Availability"]
        ]);

        const renderedEntries = entries.map(({ name, title, article, summary }) => {
            const entry = document.createElement("article");
            entry.className = "lexicon-entry";
            entry.dataset.name = name;

            const heading = document.createElement("h2");
            heading.textContent = title.trim();
            entry.append(heading);

            if (summary) {
                const summaryParagraph = document.createElement("p");
                summaryParagraph.className = "lexicon-summary";
                summaryParagraph.textContent = summary.trim();
                entry.append(summaryParagraph);
            }

            let section = null;

            article.split("\n").map((line) => line.trim()).filter(Boolean).forEach((line) => {
                const knownHeading = headingLabels.get(line.toLowerCase());

                if (knownHeading) {
                    section = document.createElement("section");

                    const sectionHeading = document.createElement("h3");
                    sectionHeading.textContent = knownHeading;
                    section.append(sectionHeading);
                    entry.append(section);
                } else if (line.includes(":")) {
                    const [label, ...textParts] = line.split(":");
                    const paragraph = document.createElement("p");
                    const strong = document.createElement("strong");

                    strong.textContent = `${label.trim()}:`;
                    paragraph.append(strong, document.createTextNode(` ${textParts.join(":").trim()}`));
                    (section || entry).append(paragraph);
                } else {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = line;
                    (section || entry).append(paragraph);
                }
            });

            return entry;
        });

        lexiconMain.replaceChildren(...renderedEntries);

        const initialQuery = new URLSearchParams(window.location.search).get("q") || "";
        const searchInput = document.querySelector("#site-search");
        if (searchInput && initialQuery) {
            searchInput.value = initialQuery;
            filterLexicon(initialQuery);
        }
    }).catch((error) => {
        console.error("Unable to load lexicon articles:", error);
        lexiconMain.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.className = "lexicon-error";
        errorMessage.textContent = "The lexicon articles could not be loaded.";
        lexiconMain.append(errorMessage);
    });
}

const filterLexicon = (query) => {
    const lexiconEntries = document.querySelectorAll(".lexicon-entry");
    if (!lexiconEntries.length) return;

    // Match complete words so, for example, "AI" does not match inside "availability".
    const queryWords = query.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    let matches = 0;

    lexiconEntries.forEach((entry) => {
        const entryWords = new Set(entry.textContent.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
        const matchesQuery = queryWords.every((word) => entryWords.has(word));
        entry.hidden = !matchesQuery;
        if (matchesQuery) matches += 1;
    });

    let noResults = document.querySelector(".lexicon-no-results");
    if (!matches && queryWords.length) {
        if (!noResults) {
            noResults = document.createElement("p");
            noResults.className = "lexicon-no-results";
            noResults.textContent = `No lexicon entries found for “${query.trim()}”.`;
            document.querySelector("#lexicon-entries")?.append(noResults);
        } else {
            noResults.textContent = `No lexicon entries found for “${query.trim()}”.`;
            noResults.hidden = false;
        }
    } else if (noResults) {
        noResults.hidden = true;
    }
};

const searchForm = document.querySelector(".nav-search");
const searchInput = document.querySelector("#site-search");

if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = searchInput.value.trim();

        if (document.querySelector("#lexicon-entries")) {
            filterLexicon(query);
            const url = new URL(window.location.href);
            if (query) url.searchParams.set("q", query);
            else url.searchParams.delete("q");
            window.history.replaceState({}, "", url);
        } else if (query) {
            window.location.href = `lexicon.html?q=${encodeURIComponent(query)}`;
        }
    });

    searchInput.addEventListener("input", () => {
        if (document.querySelector("#lexicon-entries")) {
            filterLexicon(searchInput.value);
        }
    });
}
