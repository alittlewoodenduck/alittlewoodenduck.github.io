/* =========================
   01 - ELEMENT REFERENCES
   ========================= */

const header = document.querySelector("header");
const sections = document.querySelectorAll("main > section");
const verticalNav = document.querySelector(".vertical-nav");
const navLinks = verticalNav.querySelectorAll("a");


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
    const stageCount = 5;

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

            const x = 24 + i * 60;
            const end = x + 60;

            const direction = random() > 0.5 ? 1 : -1;

            const y = direction * 12;
            const branchY = direction * 24;

            const branchEnd =
                x + 46 + Math.round(random() * 8);


            // Establish the main root path

            const start = i === 0
                ? "M 0 76 V 24 L 24 0"
                : `M ${x} 0`;

            const mainPath =
                `${start} l 12 ${y}
                 H ${end - 12}
                 L ${end} 0`;


            // Establish the branching path

            const branchPath =
                `M ${x + 24} ${y}
                 L ${x + 36} ${branchY}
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

        const panels = section.querySelectorAll(".content-panel");
        const panelNav = section.querySelector(".panel-nav");
        const frame = section.querySelector(".content-frame");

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

    });
}


/* =========================
   05 - EVENT LISTENERS
   ========================= */

window.addEventListener("scroll", updateActiveSection);
window.addEventListener("resize", updateActiveSection);

window.addEventListener("scroll", updateScrollProgress);
window.addEventListener("resize", updateScrollProgress);

updateActiveSection();
updateScrollProgress();

initialiseHorizontalNavigation();