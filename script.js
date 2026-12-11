/* =========================
   01 - ELEMENT REFERENCES
   ========================= */

const header = document.querySelector("header");
const sections = document.querySelectorAll("main > section");
const verticalNav = document.querySelector(".vertical-nav");
const navLinks = verticalNav.querySelectorAll("a");
const projectControllers = new Map();


/* =========================
   02 - ACTIVE SECTION DETECTION
   ========================= */

function updateActiveSection() {

    const midpoint = window.innerHeight / 2;

    sections.forEach((section, sectionIndex) => {

        const bounds = section.getBoundingClientRect();

        if (bounds.top <= midpoint && bounds.bottom > midpoint) {

            header.dataset.section = section.id;

            const accentColor = getComputedStyle(section)
                .getPropertyValue("--frame-accent");

            verticalNav.style.setProperty(
                "--indicator-color",
                accentColor
            );

            const backgroundColor = getComputedStyle(header)
                .getPropertyValue("--nav-background");

            verticalNav.style.setProperty(
                "--indicator-background",
                backgroundColor
            );

            navLinks.forEach((link, linkIndex) => {

                link.classList.toggle(
                    "is-reached",
                    linkIndex <= sectionIndex
                );

                if (linkIndex === sectionIndex) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }

            });
        }
    });
}


/* =========================
   03 - SCROLL PROGRESS
   ========================= */

function updateScrollProgress() {

    const scrollPosition = window.scrollY;

    const scrollableHeight =
        document.documentElement.scrollHeight
        - window.innerHeight;

    const progress = scrollableHeight > 0
        ? scrollPosition / scrollableHeight
        : 0;

    verticalNav.style.setProperty(
        "--scroll-progress",
        progress
    );
}

/* =========================
   GEOMETRIC ROOT GENERATION
   ========================= */

function createGeometricRoots(frame, seed) {

    const svgNamespace = "http://www.w3.org/2000/svg";
    const stageCount = 8;
    const stageWidth = 300 / stageCount;
    const stageScale = stageWidth / 60;

    // Seeded random number generator

    function random() {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    }


    // Generate geometry for both corners

    ["root-top", "root-bottom"].forEach(corner => {

        const svg = document.createElementNS(
            svgNamespace,
            "svg"
        );

        svg.setAttribute("viewBox", "0 0 330 92");
        svg.setAttribute("aria-hidden", "true");

        svg.classList.add("frame-roots", corner);


        // Generate individual growth stages

        for (let i = 0; i < stageCount; i++) {

            const x = 24 + i * stageWidth;
            const end = x + stageWidth;

            const direction = random() > 0.5 ? 1 : -1;

            const y = direction * 12;
            const branchY = direction * 24;

            const branchEnd =
                x + (46 + Math.round(random() * 8)) * stageScale;


            // Establish the main root path

            const start = i === 0
                ? "M 0 76 V 24 L 24 0"
                : `M ${x} 0`;

            const mainPath =
                `${start} l ${12 * stageScale} ${y}
                 H ${end - 12 * stageScale}
                 L ${end} 0`;


            // Establish the branching path

            const branchPath =
                `M ${x + 24 * stageScale} ${y}
                 L ${x + 36 * stageScale} ${branchY}
                 H ${branchEnd}`;


            // Construct the SVG geometry

            svg.innerHTML += `
                <g class="root-stage" data-stage="${i}">

                    <path d="${mainPath}"
                          pathLength="1" />

                    <path d="${branchPath}"
                          pathLength="1" />

                    <circle cx="${branchEnd}"
                            cy="${branchY}"
                            r="2.5" />

                </g>
            `;
        }

        frame.appendChild(svg);

    });


    // Control how much geometry is visible

    function updateRoots(progress) {

        const visibleStages =
            1 + Math.round(progress * (stageCount - 1));

        const stages =
            frame.querySelectorAll(".root-stage");

        stages.forEach(stage => {

            const index = Number(stage.dataset.stage);

            stage.classList.toggle(
                "is-grown",
                index < visibleStages
            );

        });
    }

    updateRoots(0);

    return updateRoots;
}

/* =========================
   04 - HORIZONTAL NAVIGATION
   ========================= */

function initialiseHorizontalNavigation() {

    sections.forEach((section, sectionIndex) => {

        const frame = section.querySelector(":scope > .content-frame");
        const panels = frame ? frame.querySelectorAll(":scope > .content-panel") : [];
        const panelNav = section.querySelector(".panel-nav");

        if (!frame) {
            return;
        }

        const updateRoots = createGeometricRoots(
            frame,
            sectionIndex + 1
        );

        if (!panelNav || panels.length < 2) {
            return;
        }

        const buttons = [];
        const tabButtons = [];

        // Create the horizontal tab container

        const tabNav = document.createElement("div");

        tabNav.className = "panel-tabs";
        tabNav.setAttribute("role", "group");
        tabNav.setAttribute("aria-label", "Content tabs");

        frame.insertBefore(tabNav, frame.firstElementChild);


        // Display the selected panel

        function showPanel(index) {

            panels.forEach((panel, panelIndex) => {

                panel.hidden = panelIndex !== index;

            });

            buttons.forEach((button, buttonIndex) => {

                button.classList.toggle(
                    "is-active",
                    buttonIndex === index
                );

                button.classList.toggle(
                    "is-reached",
                    buttonIndex <= index
                );

                button.setAttribute(
                    "aria-pressed",
                    buttonIndex === index
                );

            });

            tabButtons.forEach((tab, tabIndex) => {

                tab.classList.toggle(
                    "is-active",
                    tabIndex === index
                );

                tab.setAttribute(
                    "aria-pressed",
                    tabIndex === index
                );

            });

            section.dataset.panelIndex = index;

            const progress = index / (panels.length - 1);

            panelNav.style.setProperty(
                "--panel-progress",
                progress
            );

            updateRoots(progress);

            // A category change must pause any video in the old category.
            if (section.id === "projects") {
                refreshProjectVisibility();
            }
        }


        // Generate navigation controls

        panels.forEach((panel, index) => {

            // Navigation circle

            const button = document.createElement("button");

            button.type = "button";
            button.title = panel.dataset.title;

            button.setAttribute("aria-label", panel.dataset.title);

            button.addEventListener("click", () => {
                showPanel(index);
            });

            panelNav.appendChild(button);
            buttons.push(button);


            // Navigation tab

            const tab = document.createElement("button");

            tab.type = "button";
            tab.textContent = panel.dataset.title;

            tab.addEventListener("click", () => {
                showPanel(index);
            });

            tabNav.appendChild(tab);
            tabButtons.push(tab);

        });

                showPanel(0);

        // Direct links select both a category and an individual project.
        if (section.id === "projects") {
            document.addEventListener("click", event => {
                const link = event.target.closest("a[data-project-panel]");
                if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

                const targetIndex = Array.from(panels).findIndex(panel =>
                    panel.dataset.title === link.dataset.projectPanel
                );
                if (targetIndex === -1) return;

                // Native #projects navigation still handles the outer page.
                showPanel(targetIndex);
                const controller = projectControllers.get(panels[targetIndex]);
                if (controller && link.dataset.projectId) {
                    controller.goTo(link.dataset.projectId, false);
                }
            });
        }


        // Automatic Highlight Reel

        if (section.id === "highlights") {

            const reelDelay = 7000;

            const reelToggle =
                section.querySelector(".reel-toggle");

            const reducedMotion =
                window.matchMedia("(prefers-reduced-motion: reduce)");

            let reelPaused = reducedMotion.matches;
            let reelTimer;


            function advanceReel() {

                if (
                    reelPaused ||
                    header.dataset.section !== "highlights" ||
                    document.hidden ||
                    frame.matches(":hover") ||
                    frame.contains(document.activeElement) ||
                    panelNav.matches(":hover") ||
                    (panelNav.contains(document.activeElement) &&
                    document.activeElement.matches(":focus-visible"))
                ) {
                    return;
                }

                const currentIndex =
                    Number(section.dataset.panelIndex);

                const nextIndex =
                    (currentIndex + 1) % panels.length;

                showPanel(nextIndex);
            }


            function restartReelTimer() {

                clearInterval(reelTimer);

                reelTimer = setInterval(
                    advanceReel,
                    reelDelay
                );
            }


            // Pause and Play

            function updateReelToggle() {

                reelToggle.textContent =
                    reelPaused ? "Play" : "Pause";

                reelToggle.dataset.paused = reelPaused;
            }

            reelToggle.addEventListener("click", () => {

                reelPaused = !reelPaused;

                updateReelToggle();
                restartReelTimer();
            });


            // Reset timer after manual panel selection

            panelNav.addEventListener(
                "click",
                restartReelTimer
            );


            updateReelToggle();
            restartReelTimer();
        }

    });
}


/* =========================
   05 - PROJECT MEDIA GALLERIES
   ========================= */

// Each project's HTML buttons are the source of truth for its media.
// Empty data-src values are intentional placeholders, not broken URLs.
function createProjectGallery(card) {
    const stage = card.querySelector(".media-stage");
    const choices = Array.from(card.querySelectorAll(".media-choice"));
    let selected = choices.findIndex(choice => choice.dataset.kind === "video" && choice.dataset.src);
    if (selected < 0) selected = choices.findIndex(choice => choice.dataset.src);
    if (selected < 0) selected = 0;
    let rendered = -1;

    function pause() {
        const video = stage.querySelector("video");
        if (video && !video.paused) video.pause();
    }

    function showMessage(message) {
        const text = document.createElement("p");
        text.className = "media-placeholder";
        text.textContent = message;
        stage.replaceChildren(text);
    }

    // Only the selected media is inserted into the main viewer.
    // Videos use preload=none, and never autoplay.
    function render() {
        if (rendered === selected) return;
        pause();
        rendered = selected;
        const choice = choices[selected];
        if (!choice || !choice.dataset.src) {
            showMessage("Media to be added — " + (choice?.dataset.label || "project preview"));
            return;
        }

        const isVideo = choice.dataset.kind === "video";
        const media = document.createElement(isVideo ? "video" : "img");
        if (isVideo) {
            media.controls = true;
            media.preload = "none";
            media.playsInline = true;
            media.setAttribute("aria-label", choice.dataset.label);
            if (choice.dataset.poster) media.poster = choice.dataset.poster;
            // Also stop a different video if one is started via native controls.
            media.addEventListener("play", () => {
                document.querySelectorAll("#projects video").forEach(video => {
                    if (video !== media) video.pause();
                });
            });
        } else {
            media.alt = choice.dataset.label + " — " + card.dataset.projectTitle;
        }
        media.addEventListener("error", () => {
            if (stage.contains(media)) showMessage("Media unavailable. Check the file path in index.html.");
        });
        stage.replaceChildren(media);
        media.src = choice.dataset.src;
    }

    function updateChoices() {
        choices.forEach((choice, index) => {
            choice.classList.toggle("is-active", index === selected);
            choice.setAttribute("aria-pressed", String(index === selected));
        });
    }

    // Generate image thumbnails, video indicators, and clearly marked empty slots.
    choices.forEach((choice, index) => {
        const label = choice.textContent.trim();
        choice.dataset.label = label;
        const preview = document.createElement("span");
        preview.className = "media-choice-preview";
        preview.setAttribute("aria-hidden", "true");
        const isVideo = choice.dataset.kind === "video";
        const thumbnail = isVideo ? choice.dataset.poster : choice.dataset.src;
        if (thumbnail) {
            const image = document.createElement("img");
            image.alt = "";
            image.loading = "lazy";
            image.addEventListener("error", () => image.remove());
            image.src = thumbnail;
            preview.append(image);
        }
        if (isVideo || !thumbnail) {
            const symbol = document.createElement("span");
            symbol.className = "media-symbol";
            symbol.textContent = isVideo ? "▶" : "+";
            preview.append(symbol);
        }
        const caption = document.createElement("span");
        caption.className = "media-choice-label";
        caption.textContent = label;
        choice.classList.toggle("is-pending", !choice.dataset.src);
        choice.setAttribute("aria-label", label + (choice.dataset.src ? "" : " (not yet added)"));
        choice.replaceChildren(preview, caption);
        choice.addEventListener("click", () => {
            if (selected !== index) pause();
            selected = index;
            updateChoices();
            render();
        });
    });
    updateChoices();

    return { render, pause, stage };
}


/* =========================
   06 - INTERNAL PROJECT NAVIGATION
   ========================= */

// Outer category tabs continue to use the original showPanel() system.
// Each category has an independent vertical scroll position and active project.
function initialiseProjectNavigation() {
    document.querySelectorAll("#projects .project-category").forEach(panel => {
        const scroller = panel.querySelector(".project-scroll");
        const indexNav = panel.querySelector(".project-index");
        const cards = Array.from(scroller.querySelectorAll(":scope > .project-card"));
        const galleries = cards.map(createProjectGallery);
        const buttons = [];
        let activeIndex = -1;
        let queued = false;

        // Calculate the actual card position inside this scroll area only.
        function goTo(id, smooth = true) {
            const card = cards.find(item => item.id === id);
            if (!card || panel.hidden) return;
            const top = card.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - scroller.clientTop;
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            scroller.scrollTo({ top, behavior: smooth && !reduced ? "smooth" : "instant" });
            refresh();
        }

        cards.forEach(card => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "project-index-button";
            button.setAttribute("aria-controls", card.id);
            const dot = document.createElement("span");
            dot.className = "project-index-dot";
            dot.setAttribute("aria-hidden", "true");
            const label = document.createElement("span");
            label.className = "project-index-label";
            label.textContent = card.dataset.projectTitle;
            button.append(dot, label);
            button.addEventListener("click", () => goTo(card.id));
            indexNav.append(button);
            buttons.push(button);
        });

        function setActive(index) {
            if (index === activeIndex) return;
            activeIndex = index;
            buttons.forEach((button, i) => {
                button.classList.toggle("is-active", i === index);
                button.classList.toggle("is-reached", i <= index);
                if (i === index) button.setAttribute("aria-current", "location");
                else button.removeAttribute("aria-current");
            });
            // Keep the current name visible without scrolling the main website.
            const button = buttons[index];
            if (button) {
                const navBounds = indexNav.getBoundingClientRect();
                const bounds = button.getBoundingClientRect();
                if (bounds.top < navBounds.top) indexNav.scrollTop += bounds.top - navBounds.top;
                else if (bounds.bottom > navBounds.bottom) indexNav.scrollTop += bounds.bottom - navBounds.bottom;
                if (bounds.left < navBounds.left) indexNav.scrollLeft += bounds.left - navBounds.left;
                else if (bounds.right > navBounds.right) indexNav.scrollLeft += bounds.right - navBounds.right;
            }
        }

        function refresh() {
            if (panel.hidden || document.hidden || !cards.length) {
                galleries.forEach(gallery => gallery.pause());
                return;
            }
            const bounds = scroller.getBoundingClientRect();
            // Choose the project with the greatest visible height in the inner viewport.
            let best = 0, largest = -1;
            cards.forEach((card, index) => {
                const rect = card.getBoundingClientRect();
                const visible = Math.max(0, Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top));
                if (visible > largest) { largest = visible; best = index; }
            });
            setActive(best);

            // Load only the active gallery, when its category is on-screen.
            const headerBottom = header.getBoundingClientRect().bottom;
            const visibleTop = Math.max(bounds.top, headerBottom, 0);
            const visibleBottom = Math.min(bounds.bottom, window.innerHeight);
            const categoryVisible = visibleBottom > visibleTop;
            galleries.forEach((gallery, index) => {
                if (index === best && categoryVisible) gallery.render();
                const stage = gallery.stage.getBoundingClientRect();
                const mediaVisible = categoryVisible && stage.bottom > visibleTop && stage.top < visibleBottom;
                if (index !== best || !mediaVisible) gallery.pause();
            });
        }

        // Throttle scroll updates to one per animation frame.
        scroller.addEventListener("scroll", () => {
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { queued = false; refresh(); });
        }, { passive: true });
        projectControllers.set(panel, { goTo, refresh });
    });
}

// Called by outer scrolling, tab switches, resizing and page visibility changes.
function refreshProjectVisibility() {
    projectControllers.forEach(controller => controller.refresh());
}


/* =========================
   07 - EVENT LISTENERS
   ========================= */

window.addEventListener("scroll", updateActiveSection);
window.addEventListener("resize", updateActiveSection);

window.addEventListener("scroll", updateScrollProgress);
window.addEventListener("resize", updateScrollProgress);

updateActiveSection();
updateScrollProgress();

initialiseProjectNavigation();
initialiseHorizontalNavigation();
refreshProjectVisibility();

window.addEventListener("scroll", refreshProjectVisibility, { passive: true });
window.addEventListener("resize", refreshProjectVisibility);
document.addEventListener("visibilitychange", refreshProjectVisibility);


/* =========================
   08 - CONTACT FORM
   ========================= */

function initialiseContactForm() {

    const form =
        document.querySelector("#contact-form");

    const status =
        document.querySelector("#contact-status");

    if (!form || !status) {
        return;
    }

    const submitButton =
        form.querySelector('button[type="submit"]');


    form.addEventListener("submit", async event => {

        event.preventDefault();

        // Prevent duplicate submissions

        if (submitButton.disabled) {
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        status.textContent = "";
        status.dataset.state = "sending";


        try {

            // Collect the submitted information

            const formData = new FormData(form);


            // Send information to Formspree

            const response = await fetch(form.action, {

                method: "POST",

                body: formData,

                headers: {
                    "Accept": "application/json"
                }

            });


            // Successful submission

            if (response.ok) {

                status.textContent =
                    "Thank you! Your message has been submitted successfully.";

                status.dataset.state = "success";

                form.reset();

            } else {

                status.textContent =
                    "Unable to send your message. Please try again later.";

                status.dataset.state = "error";
            }

        } catch (error) {

            status.textContent =
                "A connection error occurred. Please try again.";

            status.dataset.state = "error";

            console.error(error);

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Send Message →";
        }

    });
}


initialiseContactForm();