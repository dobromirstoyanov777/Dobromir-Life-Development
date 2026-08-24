// Career OS keeps everything in one small object, then saves that object in localStorage.
// This keeps the code easy to follow and makes each section use the same add/edit dialog.

const STORAGE_KEY = "careerOSDataV1";

const sectionConfig = {
    education: {
        title: "Education",
        singular: "education record",
        description: "Add the academic foundations that support your next step.",
        empty: "Your education history will appear here. Add your first record to get started.",
        fields: [
            { name: "institution", label: "Institution", placeholder: "e.g. University of Ruse", required: true },
            { name: "degree", label: "Degree", placeholder: "e.g. Bachelor's Degree", required: true },
            { name: "field", label: "Field of study", placeholder: "e.g. Computer Systems and Technologies", required: true },
            { name: "period", label: "Period", placeholder: "e.g. 2024 — Present", required: true }
        ]
    },
    certificates: {
        title: "Certificates",
        singular: "certificate",
        description: "Keep a clean record of the credentials you have earned.",
        empty: "Add a certificate to keep your credentials ready when you need them.",
        fields: [
            { name: "name", label: "Certificate name", placeholder: "e.g. Google Data Analytics", required: true },
            { name: "issuer", label: "Issuer", placeholder: "e.g. Google", required: true },
            { name: "date", label: "Date earned", placeholder: "e.g. August 2026", required: true },
            { name: "credential", label: "Credential link", placeholder: "https://...", type: "url" }
        ]
    },
    skills: {
        title: "Skills",
        singular: "skill",
        description: "Map the skills you are building and the confidence you have in each one.",
        empty: "Your toolkit starts here. Add the first skill you want to own.",
        fields: [
            { name: "name", label: "Skill name", placeholder: "e.g. JavaScript", required: true },
            { name: "level", label: "Level", type: "select", required: true, options: ["Beginner", "Intermediate", "Advanced", "Expert"] }
        ]
    },
    projects: {
        title: "Projects",
        singular: "project",
        description: "Save the work that proves you can turn ideas into something real.",
        empty: "Your projects will show up here. Document something you have built.",
        fields: [
            { name: "name", label: "Project name", placeholder: "e.g. Career Dashboard", required: true },
            { name: "technologies", label: "Technologies", placeholder: "e.g. HTML, CSS, JavaScript", required: true },
            { name: "description", label: "Description", placeholder: "What did you build and what problem did it solve?", type: "textarea", fullWidth: true, required: true },
            { name: "link", label: "Project link", placeholder: "https://...", type: "url", fullWidth: true }
        ]
    },
    experience: {
        title: "Experience",
        singular: "experience record",
        description: "Capture roles, responsibilities and work that has shaped you.",
        empty: "Your work experience will appear here. Add a role, internship or meaningful responsibility.",
        fields: [
            { name: "position", label: "Position", placeholder: "e.g. Front-end Intern", required: true },
            { name: "company", label: "Company", placeholder: "e.g. Example Studio", required: true },
            { name: "dates", label: "Dates", placeholder: "e.g. June 2026 — Present", required: true },
            { name: "description", label: "Description", placeholder: "What did you do, learn or improve?", type: "textarea", fullWidth: true, required: true }
        ]
    },
    learning: {
        title: "Learning",
        singular: "learning item",
        description: "Make your next skill move visible and keep its momentum alive.",
        empty: "Add a course, topic or learning goal you are currently exploring.",
        fields: [
            { name: "topic", label: "Topic or course", placeholder: "e.g. SQL for Data Analysis", required: true },
            { name: "provider", label: "Provider", placeholder: "e.g. freeCodeCamp", required: true },
            { name: "progress", label: "Progress (%)", placeholder: "0 — 100", type: "number", min: 0, max: 100, required: true },
            { name: "link", label: "Course link", placeholder: "https://...", type: "url" }
        ]
    }
};

function makeDefaultData() {
    return {
        hasEntered: false,
        language: "auto",
        profile: {
            firstName: "",
            lastName: "",
            name: "",
            position: "",
            company: "",
            goal: ""
        },
        education: [],
        certificates: [],
        skills: [],
        projects: [],
        experience: [],
        learning: []
    };
}

function loadData() {
    const defaultData = makeDefaultData();

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!saved || typeof saved !== "object") {
            return defaultData;
        }

        const loaded = { ...defaultData, ...saved };
        loaded.profile = { ...defaultData.profile, ...(saved.profile || {}) };

        Object.keys(sectionConfig).forEach((section) => {
            loaded[section] = Array.isArray(saved[section]) ? saved[section] : [];
        });

        return loaded;
    } catch (error) {
        return defaultData;
    }
}

let data = loadData();
let activeEntry = null;
let scoreAnimationFrame = null;

const welcomeScreen = document.querySelector("#welcomeScreen");
const app = document.querySelector("#app");
const welcomeForm = document.querySelector("#welcomeForm");
const welcomeFirstName = document.querySelector("#welcomeFirstName");
const welcomeLastName = document.querySelector("#welcomeLastName");
const welcomeMessage = document.querySelector("#welcomeMessage");
const trackingNumber = document.querySelector("#trackingNumber");
const greetingName = document.querySelector("#greetingName");
const profileForm = document.querySelector("#profileForm");
const profileSaveNote = document.querySelector("#profileSaveNote");
const dashboardOverview = document.querySelector("#dashboardOverview");
const scoreRing = document.querySelector("#scoreRing");
const scoreValue = document.querySelector("#scoreValue");
const modal = document.querySelector("#entryModal");
const modalTitle = document.querySelector("#modalTitle");
const modalEyebrow = document.querySelector("#modalEyebrow");
const modalDescription = document.querySelector("#modalDescription");
const modalFields = document.querySelector("#modalFields");
const modalForm = document.querySelector("#entryForm");
const modalMessage = document.querySelector("#modalMessage");

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.warn("Career OS could not save this change locally.", error);
    }
}

function escapeHTML(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function createId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getSafeLink(value) {
    const trimmedValue = String(value || "").trim();

    if (!trimmedValue) {
        return "";
    }

    const urlValue = /^https?:\/\//i.test(trimmedValue) ? trimmedValue : `https://${trimmedValue}`;

    try {
        const url = new URL(urlValue);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (error) {
        return "";
    }
}

function getDisplayName() {
    if (data.profile.firstName) {
        return data.profile.firstName;
    }

    return String(data.profile.name || "").trim().split(" ")[0] || "there";
}

function updateProfileForm() {
    document.querySelector("#profileName").value = data.profile.name || [data.profile.firstName, data.profile.lastName].filter(Boolean).join(" ");
    document.querySelector("#profilePosition").value = data.profile.position || "";
    document.querySelector("#profileCompany").value = data.profile.company || "";
    document.querySelector("#profileGoal").value = data.profile.goal || "";
}

function updateGreeting() {
    greetingName.textContent = `, ${getDisplayName()}`;
}

function calculateScore() {
    const profileFields = ["name", "position", "company", "goal"];
    const profileScore = profileFields.reduce((total, field) => total + (data.profile[field] ? 5 : 0), 0);
    const skillsScore = Math.min(data.skills.length, 5) * 4;

    return Math.min(100,
        profileScore +
        (data.education.length ? 15 : 0) +
        (data.certificates.length ? 10 : 0) +
        skillsScore +
        (data.projects.length ? 15 : 0) +
        (data.experience.length ? 10 : 0) +
        (data.learning.length ? 10 : 0)
    );
}

function setScore(value) {
    const roundedValue = Math.round(value);
    scoreRing.style.setProperty("--score", roundedValue);
    scoreRing.setAttribute("aria-label", `Overall score: ${roundedValue} out of 100`);
    scoreValue.textContent = roundedValue;
}

function animateScore() {
    const target = calculateScore();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (scoreAnimationFrame) {
        cancelAnimationFrame(scoreAnimationFrame);
    }

    if (reducedMotion) {
        setScore(target);
        return;
    }

    const duration = 950;
    let startTime = null;
    setScore(0);

    function drawScore(timestamp) {
        if (!startTime) {
            startTime = timestamp;
        }

        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        setScore(target * easedProgress);

        if (progress < 1) {
            scoreAnimationFrame = requestAnimationFrame(drawScore);
        } else {
            scoreAnimationFrame = null;
            setScore(target);
        }
    }

    scoreAnimationFrame = requestAnimationFrame(drawScore);
}

function updateCounts() {
    Object.keys(sectionConfig).forEach((section) => {
        const countElement = document.querySelector(`#${section}Count`);

        if (countElement) {
            countElement.textContent = data[section].length;
        }
    });
}

function getItemTitle(section, item) {
    const titles = {
        education: item.degree || item.institution,
        certificates: item.name,
        skills: item.name,
        projects: item.name,
        experience: item.position,
        learning: item.topic
    };

    return titles[section] || "Untitled record";
}

function getOverviewLine(section, item) {
    const lines = {
        education: `${item.institution || "Education"} · ${item.period || "No period"}`,
        certificates: `${item.issuer || "Certificate"} · ${item.date || "No date"}`,
        skills: `${item.name || "Skill"} · ${item.level || "No level"}`,
        projects: `${item.name || "Project"} · ${item.technologies || "No technologies"}`,
        experience: `${item.position || "Experience"} · ${item.company || "No company"}`,
        learning: `${item.topic || "Learning"} · ${item.progress || 0}% complete`
    };

    return lines[section];
}

function getRecordDetails(section, item) {
    const safeLink = getSafeLink(item.link || item.credential);
    const details = {
        education: {
            subtitle: item.institution,
            meta: [item.field, item.period].filter(Boolean).join(" · "),
            description: "",
            link: ""
        },
        certificates: {
            subtitle: item.issuer,
            meta: item.date,
            description: "",
            link: safeLink
        },
        skills: {
            subtitle: "",
            meta: "",
            description: "",
            link: ""
        },
        projects: {
            subtitle: item.technologies,
            meta: "",
            description: item.description,
            link: safeLink
        },
        experience: {
            subtitle: item.company,
            meta: item.dates,
            description: item.description,
            link: ""
        },
        learning: {
            subtitle: item.provider,
            meta: "",
            description: "",
            link: safeLink
        }
    };

    return details[section];
}

function renderRecordCard(section, item) {
    const details = getRecordDetails(section, item);
    const skillBadge = section === "skills" ? `<span class="skill-level">${escapeHTML(item.level)}</span>` : "";
    const learningBadge = section === "learning" ? `
        <span class="learning-progress"><span class="learning-bar"><span style="width: ${Math.max(0, Math.min(100, Number(item.progress) || 0))}%"></span></span>${escapeHTML(item.progress)}%</span>
    ` : "";
    const linkMarkup = details.link ? `<a class="record-link" href="${escapeHTML(details.link)}" target="_blank" rel="noreferrer">Open link ↗</a>` : "";

    return `
        <article class="record-card">
            <div class="record-card-header">
                <div>
                    <h2>${escapeHTML(getItemTitle(section, item))}</h2>
                    ${details.subtitle ? `<p class="record-subtitle">${escapeHTML(details.subtitle)}</p>` : ""}
                </div>
                <div class="record-actions">
                    <button class="icon-button" type="button" data-edit="${section}" data-id="${escapeHTML(item.id)}" aria-label="Edit ${sectionConfig[section].singular}">Edit</button>
                    <button class="icon-button delete" type="button" data-delete="${section}" data-id="${escapeHTML(item.id)}" aria-label="Delete ${sectionConfig[section].singular}">Delete</button>
                </div>
            </div>
            ${details.meta ? `<p class="record-meta">${escapeHTML(details.meta)}</p>` : ""}
            ${details.description ? `<p class="record-description">${escapeHTML(details.description)}</p>` : ""}
            ${skillBadge}${learningBadge}${linkMarkup}
        </article>
    `;
}

function renderEmptyState(section) {
    return `
        <div class="empty-state">
            <div>
                <strong>No ${sectionConfig[section].title.toLowerCase()} yet</strong>
                <p>${escapeHTML(sectionConfig[section].empty)}</p>
            </div>
        </div>
    `;
}

function renderLists() {
    Object.keys(sectionConfig).forEach((section) => {
        const list = document.querySelector(`[data-list="${section}"]`);

        if (!list) {
            return;
        }

        list.innerHTML = data[section].length
            ? data[section].map((item) => renderRecordCard(section, item)).join("")
            : renderEmptyState(section);
    });
}

function renderDashboardOverview() {
    dashboardOverview.innerHTML = Object.keys(sectionConfig).map((section) => {
        const items = data[section].slice(0, 2);
        const lines = items.length
            ? `<div class="overview-lines">${items.map((item) => `<p>${escapeHTML(getOverviewLine(section, item))}</p>`).join("")}</div>`
            : `<p class="overview-empty">Nothing added yet. Your next entry starts this part of the story.</p>`;

        return `
            <article class="overview-card">
                <div class="overview-card-head">
                    <h3>${sectionConfig[section].title}</h3>
                    <span class="overview-count">${data[section].length}</span>
                </div>
                ${lines}
                <div class="overview-actions">
                    <button class="mini-link" type="button" data-view-link="${section}">Open section</button>
                    <button class="mini-link" type="button" data-add="${section}">+ Add</button>
                </div>
            </article>
        `;
    }).join("");
}

function renderAll() {
    updateGreeting();
    updateProfileForm();
    updateCounts();
    renderLists();
    renderDashboardOverview();

    if (document.querySelector('[data-page="dashboard"]').classList.contains("active")) {
        animateScore();
    } else {
        setScore(calculateScore());
    }
}

function showView(viewName) {
    const page = document.querySelector(`[data-page="${viewName}"]`);

    if (!page) {
        return;
    }

    document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view === page));
    document.querySelectorAll(".nav-button").forEach((button) => button.classList.toggle("active", button.dataset.view === viewName));

    if (viewName === "dashboard") {
        animateScore();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function animateTrackingNumber() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        trackingNumber.textContent = "62";
        return;
    }

    const target = 62;
    const duration = 1800;
    let startTime = null;

    function updateNumber(timestamp) {
        if (!startTime) {
            startTime = timestamp;
        }

        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        trackingNumber.textContent = Math.floor(target * easedProgress);

        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        } else {
            trackingNumber.textContent = target;
        }
    }

    requestAnimationFrame(updateNumber);
}

function renderModalField(field, item) {
    const value = item ? item[field.name] ?? "" : "";
    const fieldClass = field.fullWidth ? "field-label full-width" : "field-label";
    const required = field.required ? "required" : "";
    const min = field.min !== undefined ? `min="${field.min}"` : "";
    const max = field.max !== undefined ? `max="${field.max}"` : "";

    if (field.type === "textarea") {
        return `<label class="${fieldClass}">${field.label}<textarea name="${field.name}" placeholder="${escapeHTML(field.placeholder || "")}" ${required}>${escapeHTML(value)}</textarea></label>`;
    }

    if (field.type === "select") {
        const options = field.options.map((option) => `<option value="${escapeHTML(option)}" ${value === option ? "selected" : ""}>${escapeHTML(option)}</option>`).join("");
        return `<label class="${fieldClass}">${field.label}<select name="${field.name}" ${required}>${options}</select></label>`;
    }

    return `<label class="${fieldClass}">${field.label}<input name="${field.name}" type="${field.type || "text"}" value="${escapeHTML(value)}" placeholder="${escapeHTML(field.placeholder || "")}" ${min} ${max} ${required}></label>`;
}

function openModal(section, itemId = null) {
    const config = sectionConfig[section];
    const item = itemId ? data[section].find((record) => record.id === itemId) : null;

    if (!config || (itemId && !item)) {
        return;
    }

    activeEntry = { section, itemId };
    modalEyebrow.textContent = item ? "EDIT RECORD" : "NEW RECORD";
    modalTitle.textContent = item ? `Edit ${config.singular}` : `Add ${config.singular}`;
    modalDescription.textContent = config.description;
    modalFields.innerHTML = config.fields.map((field) => renderModalField(field, item)).join("");
    modalMessage.textContent = "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    window.setTimeout(() => modalFields.querySelector("input, textarea, select")?.focus(), 80);
}

function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalMessage.textContent = "";
    document.body.style.overflow = "";
    activeEntry = null;
}

function saveEntry(event) {
    event.preventDefault();

    if (!activeEntry) {
        return;
    }

    const { section, itemId } = activeEntry;
    const config = sectionConfig[section];
    const formData = new FormData(modalForm);
    const values = {};

    for (const field of config.fields) {
        const value = String(formData.get(field.name) || "").trim();

        if (field.required && !value) {
            modalMessage.textContent = `Please complete “${field.label}”.`;
            modalFields.querySelector(`[name="${field.name}"]`)?.focus();
            return;
        }

        if (field.name === "progress" && (Number(value) < 0 || Number(value) > 100)) {
            modalMessage.textContent = "Progress must be a number between 0 and 100.";
            return;
        }

        values[field.name] = value;
    }

    if (itemId) {
        const record = data[section].find((item) => item.id === itemId);
        Object.assign(record, values);
    } else {
        data[section].unshift({ id: createId(), ...values });
    }

    saveData();
    renderAll();
    closeModal();
}

function deleteEntry(section, itemId) {
    const config = sectionConfig[section];
    const record = data[section].find((item) => item.id === itemId);

    if (!record || !window.confirm(`Delete “${getItemTitle(section, record)}”? This cannot be undone.`)) {
        return;
    }

    data[section] = data[section].filter((item) => item.id !== itemId);
    saveData();
    renderAll();
}

function updateLanguageButtons() {
    document.querySelectorAll(".language-button").forEach((button) => {
        const isActive = button.dataset.language === data.language;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
}

welcomeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstName = welcomeFirstName.value.trim();
    const lastName = welcomeLastName.value.trim();

    if (!firstName) {
        welcomeMessage.textContent = "Add your first name to begin.";
        welcomeFirstName.focus();
        return;
    }

    data.profile.firstName = firstName;
    data.profile.lastName = lastName;
    data.profile.name = [firstName, lastName].filter(Boolean).join(" ");
    data.hasEntered = true;
    saveData();
    renderAll();
    app.classList.add("is-ready");
    welcomeScreen.classList.add("is-leaving");

    window.setTimeout(() => welcomeScreen.classList.add("is-hidden"), 580);
});

profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(profileForm);
    const name = String(formData.get("name") || "").trim();
    const nameParts = name.split(/\s+/).filter(Boolean);

    data.profile.name = name;
    data.profile.firstName = nameParts[0] || "";
    data.profile.lastName = nameParts.slice(1).join(" ");
    data.profile.position = String(formData.get("position") || "").trim();
    data.profile.company = String(formData.get("company") || "").trim();
    data.profile.goal = String(formData.get("goal") || "").trim();
    saveData();
    renderAll();
    profileSaveNote.textContent = "Saved locally.";

    window.setTimeout(() => {
        profileSaveNote.textContent = "";
    }, 2200);
});

document.addEventListener("click", (event) => {
    const navButton = event.target.closest("[data-view]");
    const viewLink = event.target.closest("[data-view-link]");
    const addButton = event.target.closest("[data-add]");
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (navButton) {
        showView(navButton.dataset.view);
    }

    if (viewLink) {
        showView(viewLink.dataset.viewLink);
    }

    if (addButton) {
        openModal(addButton.dataset.add);
    }

    if (editButton) {
        openModal(editButton.dataset.edit, editButton.dataset.id);
    }

    if (deleteButton) {
        deleteEntry(deleteButton.dataset.delete, deleteButton.dataset.id);
    }
});

document.querySelectorAll(".language-button").forEach((button) => {
    button.addEventListener("click", () => {
        data.language = button.dataset.language;
        saveData();
        updateLanguageButtons();
    });
});

document.querySelector("#modalClose").addEventListener("click", closeModal);
document.querySelector("#modalCancel").addEventListener("click", closeModal);
modalForm.addEventListener("submit", saveEntry);

modal.addEventListener("click", (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("open")) {
        closeModal();
    }
});

// Initial screen setup.
welcomeFirstName.value = data.profile.firstName || "";
welcomeLastName.value = data.profile.lastName || "";
updateLanguageButtons();
renderAll();

if (data.hasEntered) {
    welcomeScreen.classList.add("is-hidden");
    app.classList.add("is-ready");
    showView("dashboard");
} else {
    animateTrackingNumber();
}
