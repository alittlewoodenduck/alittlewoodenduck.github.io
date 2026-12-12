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
// Projects without supplied media use text-only cards.
function createProjectGallery(card) {
    const stage = card.querySelector(".media-stage");
    const choices = Array.from(card.querySelectorAll(".media-choice[data-src]"))
        .filter(choice => choice.dataset.src.trim());
    // Text-only projects still participate in the project index and scrolling.
    if (!stage || !choices.length) {
        return { render() {}, pause() {}, stage: null };
    }
    let selected = choices.findIndex(choice => choice.dataset.kind === "video" && choice.dataset.src);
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
        if (!choice) return;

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

    // Generate thumbnails for the available media.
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
        if (isVideo) {
            const symbol = document.createElement("span");
            symbol.className = "media-symbol";
            symbol.textContent = "▶";
            preview.append(symbol);
        }
        const caption = document.createElement("span");
        caption.className = "media-choice-label";
        caption.textContent = label;
        choice.setAttribute("aria-label", label);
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
                if (!gallery.stage) return;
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
        // Each prototype has its own information tabs.
        cards.forEach(card => initialiseProjectDetailTabs(card, refresh));
        projectControllers.set(panel, { goTo, refresh });
    });
}

// Accessible, independent tabs for the five assignment prototypes.
function initialiseProjectDetailTabs(card, refresh) {
    const tablist = card.querySelector(".project-detail-tabs");
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

    function selectTab(index, moveFocus = false) {
        tabs.forEach((tab, i) => {
            const selected = i === index;
            tab.classList.toggle("is-active", selected);
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            panels[i].hidden = !selected;
        });
        if (moveFocus) tabs[index].focus({ preventScroll: true });
        requestAnimationFrame(refresh);
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => selectTab(index));
        tab.addEventListener("keydown", event => {
            let next;
            switch (event.key) {
                case "ArrowRight": next = (index + 1) % tabs.length; break;
                case "ArrowLeft": next = (index - 1 + tabs.length) % tabs.length; break;
                case "Home": next = 0; break;
                case "End": next = tabs.length - 1; break;
                default: return;
            }
            event.preventDefault();
            selectTab(next, true);
        });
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

/* =========================
   09 - BACKGROUND NETWORK
   ========================= */

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function mulberry32(seed) {

    return function () {

        let t = seed += 0x6D2B79F5;

        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);

        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}


function addPageNetworkPath(group, pathData, variant = "secondary") {

    const svgNS = "http://www.w3.org/2000/svg";

    const variantClass = ` page-network-${variant}`;

    const crack = document.createElementNS(svgNS, "path");
    crack.setAttribute("d", pathData);
    crack.setAttribute(
        "class",
        `page-network-crack${variantClass}`
    );

    const glow = document.createElementNS(svgNS, "path");
    glow.setAttribute("d", pathData);
    glow.setAttribute(
        "class",
        `page-network-glow${variantClass}`
    );

    const line = document.createElementNS(svgNS, "path");
    line.setAttribute("d", pathData);
    line.setAttribute(
        "class",
        `page-network-line${variantClass}`
    );

    group.append(crack, glow, line);
}


function addPageNetworkNode(group, x, y, radius) {

    const svgNS = "http://www.w3.org/2000/svg";

    const outer = document.createElementNS(svgNS, "circle");
    outer.setAttribute("cx", x);
    outer.setAttribute("cy", y);
    outer.setAttribute("r", radius);
    outer.setAttribute("class", "page-network-node-outer");

    const inner = document.createElementNS(svgNS, "circle");
    inner.setAttribute("cx", x);
    inner.setAttribute("cy", y);
    inner.setAttribute("r", Math.max(radius - 2, 1.6));
    inner.setAttribute("class", "page-network-node-inner");

    const core = document.createElementNS(svgNS, "circle");
    core.setAttribute("cx", x);
    core.setAttribute("cy", y);
    core.setAttribute("r", Math.max(radius - 4, 0.9));
    core.setAttribute("class", "page-network-node-core");

    group.append(outer, inner, core);
}


function buildBackgroundNetwork() {

    const container =
        document.querySelector("#background-network");

    if (!container) {
        return;
    }

    const svgNS = "http://www.w3.org/2000/svg";

    const width = Math.max(
        document.documentElement.clientWidth,
        window.innerWidth
    );

    const height = Math.max(
        document.documentElement.scrollHeight,
        window.innerHeight
    );

    const random = mulberry32(120112026);

    container.innerHTML = "";

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("preserveAspectRatio", "none");

    const defs = document.createElementNS(svgNS, "defs");

    const filter = document.createElementNS(svgNS, "filter");
    filter.setAttribute("id", "page-network-glow");
    filter.setAttribute("x", "-50%");
    filter.setAttribute("y", "-50%");
    filter.setAttribute("width", "200%");
    filter.setAttribute("height", "200%");

    const blur = document.createElementNS(svgNS, "feGaussianBlur");
    blur.setAttribute("stdDeviation", "3");
    blur.setAttribute("result", "blur");

    const merge = document.createElementNS(svgNS, "feMerge");

    const mergeA = document.createElementNS(svgNS, "feMergeNode");
    mergeA.setAttribute("in", "blur");

    const mergeB = document.createElementNS(svgNS, "feMergeNode");
    mergeB.setAttribute("in", "SourceGraphic");

    merge.append(mergeA, mergeB);
    filter.append(blur, merge);
    defs.append(filter);
    svg.append(defs);

    const group = document.createElementNS(svgNS, "g");
group.classList.add("page-network-group");

const branches = document.createElementNS(svgNS, "g");
const nodes = document.createElementNS(svgNS, "g");

// Draw a branch terminating at a hollow circular node

function drawRootBranch(points, radius, variant = "secondary") {

    const tip = points[points.length - 1];
    const previous = points[points.length - 2];

    const dx = tip[0] - previous[0];
    const dy = tip[1] - previous[1];
    const length = Math.hypot(dx, dy);

    if (length <= radius) return;

    // Stop the line at the edge of the circle

    const endX = tip[0] - dx / length * radius;
    const endY = tip[1] - dy / length * radius;

    const path =
        points.slice(0, -1)
            .map((p, i) =>
                `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`
            ).join(" ") +
        ` L ${endX} ${endY}`;

    addPageNetworkPath(branches, path, variant);

    const node = document.createElementNS(svgNS, "circle");

    node.setAttribute("cx", tip[0]);
    node.setAttribute("cy", tip[1]);
    node.setAttribute("r", radius);
    node.setAttribute("class", "page-network-node-outer");

    nodes.append(node);
}


// Primary root

const minX = Math.min(70, width * 0.2);
const maxX = Math.max(minX, Math.min(width * 0.42, 360));

let x = clamp(width * 0.12, minX, maxX);
let y = 0;

let mainPath = `M ${x} ${y}`;

while (y < height) {

    const depth = y / height;

    const step = Math.min(
        height - y,
        90 + random() * 50
    );

    const bendY = y + step * 0.25;

    const drift = clamp(
        (random() - 0.5) * (40 + depth * 90),
        -step * 0.5,
        step * 0.5
    );

    const nextX = clamp(x + drift, minX, maxX);
    const nextY = y + step;

    // Equal X and Y displacement produces a 45-degree angle

    const diagonalY =
        bendY + Math.abs(nextX - x);

    mainPath +=
        ` L ${x} ${bendY}` +
        ` L ${nextX} ${diagonalY}` +
        ` L ${nextX} ${nextY}`;


    // Secondary roots

    const branchChance = 0.35 + depth * 0.55;

    if (
        random() < branchChance &&
        diagonalY < height - 150
    ) {

        const direction = random() > 0.5 ? 1 : -1;

        const bx = clamp(
            nextX + direction * (25 + random() * 65),
            12,
            width - 12
        );

        // Alternate between straight and diagonal branching

        const by = random() > 0.35
            ? diagonalY + Math.abs(bx - nextX)
            : diagonalY;

        const tipY = by + 25 + random() * 55;

        drawRootBranch([
            [nextX, diagonalY],
            [bx, by],
            [bx, tipY]
        ], 4.5, "secondary");


        // Smaller tertiary roots

        if (random() < 0.4 + depth * 0.5) {

            const forkY = (by + tipY) / 2;

            const tx = clamp(
                bx + direction * (15 + random() * 35),
                12,
                width - 12
            );

            const ty = forkY + Math.abs(tx - bx);

            drawRootBranch([
                [bx, forkY],
                [tx, ty],
                [tx, ty + 20]
            ], 3.5, "tertiary");
        }
    }

    x = nextX;
    y = nextY;
}


// Draw primary root first, followed by branches and nodes

addPageNetworkPath(group, mainPath, "main");

group.append(branches, nodes);

svg.append(group);
container.append(svg);
    

}


let backgroundNetworkResizeTimer = null;

window.addEventListener("resize", () => {

    clearTimeout(backgroundNetworkResizeTimer);

    backgroundNetworkResizeTimer = setTimeout(() => {
        buildBackgroundNetwork();
    }, 120);
});

buildBackgroundNetwork();