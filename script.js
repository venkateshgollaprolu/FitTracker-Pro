
/* =====================================================
   FITTRACK PRO
   Stage 04 — JavaScript Foundation
===================================================== */

/* ================= APPLICATION CONFIGURATION ================= */

const APP_CONFIG = {
    storagePrefix: "fittrack_",
    themeKey: "fittrack_theme",
    profileKey: "fittrack_profile",
    timerDuration: 30
};

const STORAGE_KEYS = {
    theme: APP_CONFIG.themeKey,
    profile: APP_CONFIG.profileKey
};


/* ================= DOM ELEMENTS ================= */

const elements = {
    sidebar: document.getElementById("sidebar"),
    menuToggle: document.getElementById("menuToggle"),
    themeToggle: document.getElementById("themeToggle"),
    themePreference: document.getElementById("themePreference"),

    profileForm: document.getElementById("profileForm"),
    userName: document.getElementById("userName"),
    welcomeName: document.getElementById("welcomeName"),
    userAvatar: document.getElementById("userAvatar"),

    pageTitle: document.getElementById("pageTitle"),
    navLinks: document.querySelectorAll(".nav-link"),

    currentYear: document.getElementById("currentYear"),
    routineDate: document.getElementById("routineDate"),

    timerDisplay: document.getElementById("timerDisplay"),
    timerStartBtn: document.getElementById("timerStartBtn"),
    timerPauseBtn: document.getElementById("timerPauseBtn"),
    timerResetBtn: document.getElementById("timerResetBtn"),

    toastContainer: document.getElementById("toastContainer"),

    notificationToggle: document.getElementById("notificationToggle"),
    enableNotificationsBtn: document.getElementById("enableNotificationsBtn"),

    createWorkoutBtn: document.getElementById("createWorkoutBtn"),
    routineName: document.getElementById("routineName"),

    exportDataBtn: document.getElementById("exportDataBtn"),
    resetDataBtn: document.getElementById("resetDataBtn")
};


/* ================= STORAGE MANAGER ================= */

const StorageManager = {

    save(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Storage save error:", error);
            showToast("Unable to save data. Check browser storage.", "error");
            return false;
        }
    },

    get(key, fallback = null) {
        try {
            const storedData = localStorage.getItem(key);

            return storedData !== null
                ? JSON.parse(storedData)
                : fallback;

        } catch (error) {
            console.error("Storage read error:", error);
            return fallback;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error("Storage removal error:", error);
        }
    }
};


/* ================= TOAST NOTIFICATIONS ================= */

function showToast(message, type = "success") {

    if (!elements.toastContainer) return;

    const toast = document.createElement("div");

    toast.className = "toast";
    toast.textContent = message;

    if (type === "error") {
        toast.style.borderLeftColor = "#ef4444";
    }

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(20px)";

        setTimeout(() => toast.remove(), 300);

    }, 3000);
}


/* ================= DATE AND INITIALIZATION ================= */

function initializeDate() {

    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
    }

    if (elements.routineDate) {
        elements.routineDate.textContent =
            new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });
    }
}


/* ================= SIDEBAR NAVIGATION ================= */

function initializeNavigation() {

    if (!elements.sidebar || !elements.menuToggle) return;

    elements.menuToggle.addEventListener("click", () => {
        const isOpen = elements.sidebar.classList.toggle("open");

        elements.menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    elements.navLinks.forEach(link => {

        link.addEventListener("click", () => {

            elements.sidebar.classList.remove("open");

            elements.menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );

        });

    });

    window.addEventListener("hashchange", updateActiveNavigation);

    updateActiveNavigation();
}


function updateActiveNavigation() {

    const currentHash = window.location.hash || "#dashboard";

    elements.navLinks.forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === currentHash
        );

    });

    const activeLink = document.querySelector(
        `.sidebar-nav a[href="${currentHash}"]`
    );

    if (activeLink && elements.pageTitle) {

        const label = activeLink.querySelector("span");

        if (label) {
            elements.pageTitle.textContent = label.textContent;
        }

    } else if (elements.pageTitle) {

        elements.pageTitle.textContent = "Dashboard";

    }

}


/* ================= THEME MANAGEMENT ================= */

function applyTheme(theme) {

    const isLight = theme === "light";

    document.body.classList.toggle("light-theme", isLight);

    if (elements.themeToggle) {

        elements.themeToggle.innerHTML = isLight
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';

        elements.themeToggle.setAttribute(
            "aria-label",
            isLight ? "Switch to dark theme" : "Switch to light theme"
        );

    }

    if (elements.themePreference) {
        elements.themePreference.value = theme;
    }

    StorageManager.save(STORAGE_KEYS.theme, theme);
}


function initializeTheme() {

    const savedTheme = StorageManager.get(
        STORAGE_KEYS.theme,
        "dark"
    );

    applyTheme(savedTheme);

    if (elements.themeToggle) {

        elements.themeToggle.addEventListener("click", () => {

            const nextTheme = document.body.classList.contains("light-theme")
                ? "dark"
                : "light";

            applyTheme(nextTheme);

            showToast(
                nextTheme === "light"
                    ? "Light theme enabled."
                    : "Dark theme enabled."
            );

        });

    }

    if (elements.themePreference) {

        elements.themePreference.addEventListener("change", event => {

            applyTheme(event.target.value);

            showToast("Appearance updated.");

        });

    }

}


/* ================= FITNESS PROFILE ================= */

function getProfileFormData() {

    return {
        name: elements.userName.value.trim(),

        age: document.getElementById("userAge").value,

        gender: document.getElementById("gender").value,

        height: document.getElementById("height").value,

        weight: document.getElementById("weight").value,

        fitnessLevel: document.getElementById("fitnessLevel").value,

        fitnessGoal: document.getElementById("fitnessGoal").value,

        equipment: document.getElementById("equipment").value,

        updatedAt: new Date().toISOString()
    };

}


function saveProfile(event) {

    event.preventDefault();

    const profile = getProfileFormData();

    if (!profile.name) {
        showToast("Please enter your name.", "error");
        elements.userName.focus();
        return;
    }

    if (!profile.fitnessGoal) {
        showToast("Please select your fitness goal.", "error");
        document.getElementById("fitnessGoal").focus();
        return;
    }

    if (!profile.fitnessLevel) {
        showToast("Please select your fitness experience.", "error");
        document.getElementById("fitnessLevel").focus();
        return;
    }

    if (!StorageManager.save(STORAGE_KEYS.profile, profile)) {
        return;
    }

    updateProfileDisplay(profile);

    showToast("Your fitness profile has been saved!");

}


function updateProfileDisplay(profile) {

    if (elements.welcomeName) {
        elements.welcomeName.textContent = profile.name || "Athlete";
    }

    if (elements.userAvatar) {

        const initials = profile.name
            ? profile.name.charAt(0).toUpperCase()
            : "";

        elements.userAvatar.textContent = initials || "";

        if (!initials) {
            elements.userAvatar.innerHTML =
                '<i class="fa-solid fa-user"></i>';
        }

    }

}


function loadProfile() {

    const profile = StorageManager.get(STORAGE_KEYS.profile);

    if (!profile) return;

    const fields = {
        userName: profile.name,
        userAge: profile.age,
        gender: profile.gender,
        height: profile.height,
        weight: profile.weight,
        fitnessLevel: profile.fitnessLevel,
        fitnessGoal: profile.fitnessGoal,
        equipment: profile.equipment
    };

    Object.entries(fields).forEach(([id, value]) => {

        const field = document.getElementById(id);

        if (field && value !== undefined && value !== null) {
            field.value = value;
        }

    });

    updateProfileDisplay(profile);

}


function initializeProfile() {

    if (!elements.profileForm) return;

    elements.profileForm.addEventListener("submit", saveProfile);

    loadProfile();

}


/* ================= WORKOUT TIMER ================= */

let timerRemaining = APP_CONFIG.timerDuration;
let timerInterval = null;
let timerRunning = false;
let timerEndTime = null;


function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}


function updateTimerDisplay() {

    if (elements.timerDisplay) {
        elements.timerDisplay.textContent = formatTime(timerRemaining);
    }

}


function stopTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
    timerRunning = false;
    timerEndTime = null;

}


function startTimer() {

    if (timerRunning) return;

    if (timerRemaining <= 0) {
        timerRemaining = APP_CONFIG.timerDuration;
    }

    timerRunning = true;
    timerEndTime = Date.now() + timerRemaining * 1000;

    if (elements.timerStartBtn) {
        elements.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Running';
    }

    timerInterval = setInterval(() => {

        timerRemaining = Math.max(
            0,
            Math.ceil((timerEndTime - Date.now()) / 1000)
        );

        updateTimerDisplay();

        if (timerRemaining <= 0) {

            stopTimer();

            if (elements.timerStartBtn) {
                elements.timerStartBtn.innerHTML =
                    '<i class="fa-solid fa-play"></i> Start';
            }

            showToast("Workout timer completed! Great job.");

        }

    }, 200);

}


function pauseTimer() {

    if (!timerRunning) return;

    timerRemaining = Math.max(
        0,
        Math.ceil((timerEndTime - Date.now()) / 1000)
    );

    stopTimer();

    if (elements.timerStartBtn) {
        elements.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Resume';
    }

    updateTimerDisplay();

}


function resetTimer() {

    stopTimer();

    timerRemaining = APP_CONFIG.timerDuration;

    updateTimerDisplay();

    if (elements.timerStartBtn) {
        elements.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Start';
    }

}


function initializeTimer() {

    if (elements.timerStartBtn) {
        elements.timerStartBtn.addEventListener("click", startTimer);
    }

    if (elements.timerPauseBtn) {
        elements.timerPauseBtn.addEventListener("click", pauseTimer);
    }

    if (elements.timerResetBtn) {
        elements.timerResetBtn.addEventListener("click", resetTimer);
    }

    updateTimerDisplay();

}


/* ================= BROWSER NOTIFICATIONS ================= */

async function requestNotificationPermission() {

    if (!("Notification" in window)) {

        showToast(
            "Browser notifications are not supported.",
            "error"
        );

        return;

    }

    if (Notification.permission === "granted") {

        showToast("Browser notifications are already enabled.");

        return;

    }

    if (Notification.permission === "denied") {

        showToast(
            "Notifications are blocked. Change permission in browser settings.",
            "error"
        );

        return;

    }

    try {

        const permission = await Notification.requestPermission();

        if (permission === "granted") {

            showToast("Browser notification permission granted!");

        } else {

            showToast("Notification permission was not granted.", "error");

        }

    } catch (error) {

        console.error("Notification permission error:", error);

        showToast("Unable to request notification permission.", "error");

    }

}


function initializeNotifications() {

    if (elements.enableNotificationsBtn) {

        elements.enableNotificationsBtn.addEventListener(
            "click",
            requestNotificationPermission
        );

    }

    if (elements.notificationToggle) {

        elements.notificationToggle.addEventListener("click", () => {

            window.location.hash = "reminders";

            showToast("Manage your workout reminders here.");

        });

    }

}


/* ================= WORKOUT PLANNER SHORTCUT ================= */

function initializePlannerShortcut() {

    if (!elements.createWorkoutBtn) return;

    elements.createWorkoutBtn.addEventListener("click", () => {

        window.location.hash = "planner";

        setTimeout(() => {

            if (elements.routineName) {
                elements.routineName.focus();
            }

        }, 100);

    });

}


/* ================= EXPORT APPLICATION DATA ================= */

function exportApplicationData() {

    const applicationData = {};

    for (let index = 0; index < localStorage.length; index++) {

        const key = localStorage.key(index);

        if (key && key.startsWith(APP_CONFIG.storagePrefix)) {

            applicationData[key] = StorageManager.get(key);

        }

    }

    const exportData = {
        application: "FitTrack Pro",
        exportedAt: new Date().toISOString(),
        data: applicationData
    };

    const blob = new Blob(
        [JSON.stringify(exportData, null, 2)],
        { type: "application/json" }
    );

    const downloadURL = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = downloadURL;
    link.download = "fittrack-pro-backup.json";

    document.body.appendChild(link);

    link.click();
    link.remove();

    URL.revokeObjectURL(downloadURL);

    showToast("Your fitness data export has started.");

}


/* ================= RESET APPLICATION DATA ================= */

function resetApplicationData() {

    const confirmed = window.confirm(
        "Are you sure you want to reset all FitTrack Pro data? This action cannot be undone."
    );

    if (!confirmed) return;

    const keysToRemove = [];

    for (let index = 0; index < localStorage.length; index++) {

        const key = localStorage.key(index);

        if (key && key.startsWith(APP_CONFIG.storagePrefix)) {
            keysToRemove.push(key);
        }

    }

    keysToRemove.forEach(key => {
        StorageManager.remove(key);
    });

    stopTimer();

    showToast("Application data reset. Reloading...");

    setTimeout(() => {
        window.location.reload();
    }, 700);

}


function initializeSettings() {

    if (elements.exportDataBtn) {

        elements.exportDataBtn.addEventListener(
            "click",
            exportApplicationData
        );

    }

    if (elements.resetDataBtn) {

        elements.resetDataBtn.addEventListener(
            "click",
            resetApplicationData
        );

    }

}


/* ================= APPLICATION INITIALIZATION ================= */

function initializeApp() {

    initializeDate();

    initializeNavigation();

    initializeTheme();

    initializeProfile();

    initializeTimer();

    initializeNotifications();

    initializePlannerShortcut();

    initializeSettings();

    console.log("FitTrack Pro JavaScript initialized successfully.");

}


document.addEventListener("DOMContentLoaded", initializeApp);
