
/* =========================================================
   FITTRACK PRO
   MASTER JAVASCRIPT APPLICATION
   Covers application functionality planned across Stages 01–14

   Technologies:
   - Vanilla JavaScript
   - Local Storage
   - Fetch API
   - Chart.js
   - Browser Notifications API
========================================================= */

"use strict";


/* =========================================================
   1. APPLICATION CONFIGURATION
========================================================= */

const CONFIG = {
    appName: "FitTrack Pro",

    storagePrefix: "fittrack_",

    timerDuration: 30,

    waterGoal: 8,

    stepGoal: 8000,

    defaultWorkoutDuration: 30,

    reminderCheckInterval: 15000,

    exerciseDatabase: "./exercises.json"
};


const STORAGE = {
    profile: "fittrack_profile",
    theme: "fittrack_theme",
    exercises: "fittrack_exercises",
    routines: "fittrack_routines",
    dailyTasks: "fittrack_daily_tasks",
    reminders: "fittrack_reminders",
    progress: "fittrack_progress",
    water: "fittrack_water",
    sleep: "fittrack_sleep",
    steps: "fittrack_steps",
    records: "fittrack_records",
    achievements: "fittrack_achievements"
};


const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];


const GOALS = {
    "weight-loss": {
        title: "Weight Loss",
        description:
            "Focus on sustainable activity, cardiovascular exercise, strength training and consistent habits."
    },

    "muscle-building": {
        title: "Muscle Building",
        description:
            "Focus on progressive resistance training, adequate recovery and balanced nutrition."
    },

    "strength": {
        title: "Strength Training",
        description:
            "Build strength through structured resistance exercises and gradual progression."
    },

    "general-fitness": {
        title: "General Fitness",
        description:
            "Develop a balanced routine combining strength, cardio, mobility and recovery."
    },

    "flexibility": {
        title: "Flexibility",
        description:
            "Improve mobility and flexibility through controlled stretching and movement exercises."
    }
};


/* =========================================================
   2. DOM ELEMENT MANAGER
========================================================= */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    Array.from(parent.querySelectorAll(selector));


const DOM = {
    sidebar: $("#sidebar"),
    menuToggle: $("#menuToggle"),
    themeToggle: $("#themeToggle"),
    themePreference: $("#themePreference"),

    pageTitle: $("#pageTitle"),

    profileForm: $("#profileForm"),
    userName: $("#userName"),
    welcomeName: $("#welcomeName"),
    userAvatar: $("#userAvatar"),

    goal: $("#fitnessGoal"),
    fitnessLevel: $("#fitnessLevel"),

    goalDescription: $("#goalDescription"),
    profileCompletionText: $("#profileCompletionText"),
    profileCompletionBar: $("#profileCompletionBar"),

    workoutDays: $$('input[name="workoutDays"]'),

    exerciseSearch: $("#exerciseSearch"),
    categoryFilter: $("#categoryFilter"),
    difficultyFilter: $("#difficultyFilter"),

    exerciseGrid: $("#exerciseGrid"),
    recommendedExercises: $("#recommendedExercises"),
    muscleGrid: $("#muscleGrid"),
    muscleExercises: $("#muscleExercises"),

    plannerForm: $("#plannerForm"),
    routineName: $("#routineName"),
    routineGrid: $("#routineGrid"),
    createWorkoutBtn: $("#createWorkoutBtn"),

    dailyExerciseList: $("#dailyExerciseList"),
    dailyCompletion: $("#dailyCompletion"),
    dailyProgressBar: $("#dailyProgressBar"),
    todayWorkout: $("#todayWorkout"),
    completeWorkoutBtn: $("#completeWorkoutBtn"),

    timerDisplay: $("#timerDisplay"),
    timerStartBtn: $("#timerStartBtn"),
    timerPauseBtn: $("#timerPauseBtn"),
    timerResetBtn: $("#timerResetBtn"),

    reminderForm: $("#reminderForm"),
    reminderList: $("#reminderList"),
    enableNotificationsBtn: $("#enableNotificationsBtn"),
    notificationToggle: $("#notificationToggle"),

    weeklyWorkoutChart: $("#weeklyWorkoutChart"),
    workoutDistributionChart: $("#workoutDistributionChart"),

    recordExercise: $("#recordExercise"),
    recordValue: $("#recordValue"),
    saveRecordBtn: $("#saveRecordBtn"),
    personalRecords: $("#personalRecords"),

    waterAmount: $("#waterAmount"),
    addWaterBtn: $("#addWaterBtn"),
    sleepHours: $("#sleepHours"),
    saveSleepBtn: $("#saveSleepBtn"),
    dailySteps: $("#dailySteps"),
    saveStepsBtn: $("#saveStepsBtn"),

    achievementGrid: $("#achievementGrid"),

    exportDataBtn: $("#exportDataBtn"),
    resetDataBtn: $("#resetDataBtn"),

    toastContainer: $("#toastContainer"),

    currentYear: $("#currentYear"),
    routineDate: $("#routineDate")
};


/* =========================================================
   3. APPLICATION STATE
========================================================= */

const STATE = {
    exercises: [],

    profile: null,

    routines: [],

    reminders: [],

    progress: [],

    records: [],

    achievements: [],

    selectedMuscle: null,

    timer: {
        remaining: CONFIG.timerDuration,
        interval: null,
        running: false,
        endTime: null
    },

    charts: {
        weekly: null,
        distribution: null
    }
};


/* =========================================================
   4. LOCAL STORAGE MANAGER
========================================================= */

const Storage = {

    get(key, fallback = null) {

        try {

            const value = localStorage.getItem(key);

            return value !== null
                ? JSON.parse(value)
                : fallback;

        } catch (error) {

            console.error("Storage read error:", key, error);

            return fallback;

        }

    },


    save(key, value) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );

            return true;

        } catch (error) {

            console.error("Storage save error:", key, error);

            notify(
                "Unable to save data. Check browser storage.",
                "error"
            );

            return false;

        }

    },


    remove(key) {

        try {

            localStorage.removeItem(key);

        } catch (error) {

            console.error("Storage removal error:", error);

        }

    },


    getAll() {

        const result = {};

        for (let index = 0; index < localStorage.length; index++) {

            const key = localStorage.key(index);

            if (key && key.startsWith(CONFIG.storagePrefix)) {

                result[key] = this.get(key);

            }

        }

        return result;

    },


    clearAll() {

        const keys = Object.keys(this.getAll());

        keys.forEach(key => this.remove(key));

    }

};


/* =========================================================
   5. UTILITIES
========================================================= */

function todayKey() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function createId() {

    if (window.crypto && typeof window.crypto.randomUUID === "function") {

        return window.crypto.randomUUID();

    }

    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


function formatTime(seconds) {

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0")
    );

}


function getDayName(date = new Date()) {

    return DAYS[date.getDay()];

}


function getDateLabel(date = new Date()) {

    return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

}


/* =========================================================
   6. TOAST NOTIFICATIONS
========================================================= */

function notify(message, type = "success") {

    if (!DOM.toastContainer) {

        console.log(message);

        return;

    }

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.textContent = message;

    if (type === "error") {

        toast.style.borderLeftColor = "#ef4444";

    }

    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {

        toast.style.opacity = "0";

        toast.style.transform = "translateX(20px)";

        setTimeout(() => toast.remove(), 300);

    }, 3000);

}


/* =========================================================
   7. DATE INITIALIZATION
========================================================= */

function initializeDates() {

    if (DOM.currentYear) {

        DOM.currentYear.textContent = new Date().getFullYear();

    }

    if (DOM.routineDate) {

        DOM.routineDate.textContent = getDateLabel();

    }

}


/* =========================================================
   8. NAVIGATION
========================================================= */

function updateNavigation() {

    const hash = window.location.hash || "#dashboard";

    const sections = $$(".content-section");

    const links = $$(".sidebar-nav .nav-link, .sidebar-bottom .nav-link");

    const validSection = $(hash);

    const activeSection =
        validSection && validSection.classList.contains("content-section")
            ? validSection
            : $("#dashboard");

    if (!activeSection) return;

    sections.forEach(section => {

        section.style.display =
            section === activeSection ? "block" : "none";

    });

    links.forEach(link => {

        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${activeSection.id}`
        );

    });

    if (DOM.pageTitle) {

        const activeLink = links.find(
            link => link.getAttribute("href") === `#${activeSection.id}`
        );

        const label = activeLink?.querySelector("span");

        DOM.pageTitle.textContent =
            label?.textContent || "Dashboard";

    }

    if (DOM.sidebar) {

        DOM.sidebar.classList.remove("open");

    }

    if (DOM.menuToggle) {

        DOM.menuToggle.setAttribute("aria-expanded", "false");

    }

}


function initializeNavigation() {

    if (DOM.menuToggle && DOM.sidebar) {

        DOM.menuToggle.addEventListener("click", () => {

            const open = DOM.sidebar.classList.toggle("open");

            DOM.menuToggle.setAttribute(
                "aria-expanded",
                String(open)
            );

        });

    }

    window.addEventListener("hashchange", updateNavigation);

    updateNavigation();

}


/* =========================================================
   9. THEME MANAGEMENT
========================================================= */

function applyTheme(theme, persist = true) {

    const selectedTheme =
        theme === "light" ? "light" : "dark";

    document.body.classList.toggle(
        "light-theme",
        selectedTheme === "light"
    );

    if (DOM.themeToggle) {

        DOM.themeToggle.innerHTML =
            selectedTheme === "light"
                ? '<i class="fa-solid fa-sun"></i>'
                : '<i class="fa-solid fa-moon"></i>';

    }

    if (DOM.themePreference) {

        DOM.themePreference.value = selectedTheme;

    }

    if (persist) {

        Storage.save(STORAGE.theme, selectedTheme);

    }

}


function initializeTheme() {

    applyTheme(Storage.get(STORAGE.theme, "dark"), false);

    DOM.themeToggle?.addEventListener("click", () => {

        const nextTheme =
            document.body.classList.contains("light-theme")
                ? "dark"
                : "light";

        applyTheme(nextTheme);

        notify(`${nextTheme} theme enabled.`);

    });

    DOM.themePreference?.addEventListener("change", event => {

        applyTheme(event.target.value);

        notify("Appearance updated.");

    });

}


/* =========================================================
   10. FITNESS PROFILE
========================================================= */

function collectProfile() {

    const selectedDays = DOM.workoutDays
        .filter(day => day.checked)
        .map(day => day.value);

    return {

        name: $("#userName")?.value.trim() || "",

        age: $("#userAge")?.value || "",

        gender: $("#gender")?.value || "",

        height: $("#height")?.value || "",

        weight: $("#weight")?.value || "",

        fitnessLevel: $("#fitnessLevel")?.value || "",

        fitnessGoal: $("#fitnessGoal")?.value || "",

        equipment: $("#equipment")?.value || "bodyweight",

        workoutDays: selectedDays,

        workoutDuration: $("#workoutDuration")?.value || "30",

        preferredWorkoutTime:
            $("#preferredWorkoutTime")?.value || "morning",

        updatedAt: new Date().toISOString()

    };

}


function validateProfile(profile) {

    if (!profile.name) {

        notify("Please enter your name.", "error");

        $("#userName")?.focus();

        return false;

    }

    if (!profile.fitnessGoal) {

        notify("Please select your fitness goal.", "error");

        $("#fitnessGoal")?.focus();

        return false;

    }

    if (!profile.fitnessLevel) {

        notify("Please select your fitness level.", "error");

        $("#fitnessLevel")?.focus();

        return false;

    }

    if (profile.age !== "") {

        const age = Number(profile.age);

        if (!Number.isInteger(age) || age < 13 || age > 100) {

            notify("Enter a valid age between 13 and 100.", "error");

            return false;

        }

    }

    if (profile.height !== "") {

        const height = Number(profile.height);

        if (!Number.isFinite(height) || height < 50 || height > 250) {

            notify("Enter a valid height.", "error");

            return false;

        }

    }

    if (profile.weight !== "") {

        const weight = Number(profile.weight);

        if (!Number.isFinite(weight) || weight < 20 || weight > 300) {

            notify("Enter a valid weight.", "error");

            return false;

        }

    }

    if (profile.workoutDays.length === 0) {

        notify("Select at least one workout day.", "error");

        return false;

    }

    return true;

}


function updateProfileDisplay(profile) {

    if (DOM.welcomeName) {

        DOM.welcomeName.textContent = profile.name || "Athlete";

    }

    if (DOM.userAvatar) {

        DOM.userAvatar.textContent = profile.name
            ? profile.name.charAt(0).toUpperCase()
            : "";

        if (!profile.name) {

            DOM.userAvatar.innerHTML =
                '<i class="fa-solid fa-user"></i>';

        }

    }

}


function updateGoalDescription() {

    if (!DOM.goalDescription || !DOM.goal) return;

    const goal = GOALS[DOM.goal.value];

    if (!goal) {

        DOM.goalDescription.textContent =
            "Select a fitness goal to see its description.";

        return;

    }

    const heading = document.createElement("h3");

    heading.textContent = goal.title;

    const paragraph = document.createElement("p");

    paragraph.textContent = goal.description;

    DOM.goalDescription.replaceChildren(heading, paragraph);

}


function calculateProfileCompletion(profile) {

    const fields = [

        profile.name,

        profile.age,

        profile.gender,

        profile.height,

        profile.weight,

        profile.fitnessLevel,

        profile.fitnessGoal,

        profile.equipment,

        profile.workoutDays.length > 0,

        profile.workoutDuration,

        profile.preferredWorkoutTime

    ];

    const completed = fields.filter(value => {

        if (typeof value === "boolean") return value;

        return value !== null &&
            value !== undefined &&
            String(value).trim() !== "";

    }).length;

    return Math.round(completed / fields.length * 100);

}


function updateProfileCompletion() {

    const profile = collectProfile();

    const percentage = calculateProfileCompletion(profile);

    if (DOM.profileCompletionText) {

        DOM.profileCompletionText.textContent =
            `${percentage}%`;

    }

    if (DOM.profileCompletionBar) {

        DOM.profileCompletionBar.style.width =
            `${percentage}%`;

    }

}


function saveProfile(event) {

    event.preventDefault();

    const profile = collectProfile();

    if (!validateProfile(profile)) return;

    if (!Storage.save(STORAGE.profile, profile)) return;

    STATE.profile = profile;

    updateProfileDisplay(profile);

    updateGoalDescription();

    updateProfileCompletion();

    generateRecommendations();

    notify("Your fitness profile has been saved!");

}


function loadProfile() {

    const profile = Storage.get(STORAGE.profile);

    if (!profile) {

        updateProfileCompletion();

        return;

    }

    STATE.profile = profile;

    const fieldMap = {

        userName: profile.name,

        userAge: profile.age,

        gender: profile.gender,

        height: profile.height,

        weight: profile.weight,

        fitnessLevel: profile.fitnessLevel,

        fitnessGoal: profile.fitnessGoal,

        equipment: profile.equipment,

        workoutDuration: profile.workoutDuration,

        preferredWorkoutTime: profile.preferredWorkoutTime

    };

    Object.entries(fieldMap).forEach(([id, value]) => {

        const field = $(`#${id}`);

        if (field && value !== undefined && value !== null) {

            field.value = value;

        }

    });

    DOM.workoutDays.forEach(day => {

        day.checked =
            Array.isArray(profile.workoutDays) &&
            profile.workoutDays.includes(day.value);

    });

    updateProfileDisplay(profile);

    updateGoalDescription();

    updateProfileCompletion();

}


function initializeProfile() {

    DOM.profileForm?.addEventListener("submit", saveProfile);

    DOM.profileForm?.addEventListener("input", updateProfileCompletion);

    DOM.profileForm?.addEventListener("change", () => {

        updateProfileCompletion();

        updateGoalDescription();

    });

    loadProfile();

}


/* =========================================================
   11. EXERCISE DATABASE
========================================================= */

const DEFAULT_EXERCISES = [

    {
        id: 1,
        name: "Push Ups",
        category: "strength",
        muscle: ["chest", "triceps", "shoulders"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength", "muscle-building"],
        duration: 5,
        sets: 3,
        reps: 12,
        description: "A bodyweight upper-body pushing exercise.",
        icon: "fa-person"
    },

    {
        id: 2,
        name: "Squats",
        category: "strength",
        muscle: ["legs", "glutes"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength", "muscle-building"],
        duration: 5,
        sets: 3,
        reps: 15,
        description: "A lower-body exercise targeting the quadriceps and glutes.",
        icon: "fa-person-walking"
    },

    {
        id: 3,
        name: "Plank",
        category: "core",
        muscle: ["abs"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength"],
        duration: 3,
        sets: 3,
        reps: 30,
        description: "An isometric core stability exercise.",
        icon: "fa-person"
    },

    {
        id: 4,
        name: "Jumping Jacks",
        category: "cardio",
        muscle: ["legs", "shoulders"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["weight-loss", "general-fitness"],
        duration: 5,
        sets: 3,
        reps: 30,
        description: "A cardiovascular warm-up exercise.",
        icon: "fa-person-running"
    },

    {
        id: 5,
        name: "Lunges",
        category: "strength",
        muscle: ["legs", "glutes"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength"],
        duration: 5,
        sets: 3,
        reps: 12,
        description: "A unilateral lower-body exercise.",
        icon: "fa-person-walking"
    },

    {
        id: 6,
        name: "Burpees",
        category: "cardio",
        muscle: ["chest", "legs", "shoulders"],
        difficulty: "advanced",
        equipment: "bodyweight",
        goal: ["weight-loss", "general-fitness"],
        duration: 5,
        sets: 3,
        reps: 10,
        description: "A full-body conditioning exercise.",
        icon: "fa-fire"
    },

    {
        id: 7,
        name: "Bicep Curls",
        category: "strength",
        muscle: ["biceps"],
        difficulty: "beginner",
        equipment: "dumbbells",
        goal: ["muscle-building", "strength"],
        duration: 5,
        sets: 3,
        reps: 12,
        description: "An upper-arm resistance exercise.",
        icon: "fa-hand-fist"
    },

    {
        id: 8,
        name: "Triceps Extensions",
        category: "strength",
        muscle: ["triceps"],
        difficulty: "intermediate",
        equipment: "dumbbells",
        goal: ["muscle-building", "strength"],
        duration: 5,
        sets: 3,
        reps: 12,
        description: "A resistance exercise targeting the triceps.",
        icon: "fa-dumbbell"
    },

    {
        id: 9,
        name: "Shoulder Press",
        category: "strength",
        muscle: ["shoulders"],
        difficulty: "intermediate",
        equipment: "dumbbells",
        goal: ["muscle-building", "strength"],
        duration: 5,
        sets: 3,
        reps: 10,
        description: "An upper-body pressing exercise.",
        icon: "fa-dumbbell"
    },

    {
        id: 10,
        name: "Bent Over Rows",
        category: "strength",
        muscle: ["back", "biceps"],
        difficulty: "intermediate",
        equipment: "dumbbells",
        goal: ["muscle-building", "strength"],
        duration: 5,
        sets: 3,
        reps: 12,
        description: "A pulling exercise targeting the back.",
        icon: "fa-dumbbell"
    },

    {
        id: 11,
        name: "Calf Raises",
        category: "strength",
        muscle: ["calves"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength"],
        duration: 4,
        sets: 3,
        reps: 15,
        description: "An exercise targeting the calf muscles.",
        icon: "fa-shoe-prints"
    },

    {
        id: 12,
        name: "Glute Bridges",
        category: "strength",
        muscle: ["glutes"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["general-fitness", "strength"],
        duration: 5,
        sets: 3,
        reps: 15,
        description: "A hip extension exercise targeting the glutes.",
        icon: "fa-person"
    },

    {
        id: 13,
        name: "Running",
        category: "cardio",
        muscle: ["legs"],
        difficulty: "intermediate",
        equipment: "bodyweight",
        goal: ["weight-loss", "general-fitness"],
        duration: 15,
        sets: 1,
        reps: 1,
        description: "A cardiovascular endurance activity.",
        icon: "fa-person-running"
    },

    {
        id: 14,
        name: "Mountain Climbers",
        category: "cardio",
        muscle: ["abs", "shoulders", "legs"],
        difficulty: "intermediate",
        equipment: "bodyweight",
        goal: ["weight-loss", "general-fitness"],
        duration: 5,
        sets: 3,
        reps: 20,
        description: "A dynamic core and conditioning exercise.",
        icon: "fa-fire"
    },

    {
        id: 15,
        name: "Stretching",
        category: "flexibility",
        muscle: ["legs", "back", "shoulders"],
        difficulty: "beginner",
        equipment: "bodyweight",
        goal: ["flexibility", "general-fitness"],
        duration: 10,
        sets: 1,
        reps: 1,
        description: "Gentle mobility and flexibility movements.",
        icon: "fa-person"
    }

];


function validateExercise(exercise) {

    return exercise &&
        exercise.id !== undefined &&
        typeof exercise.name === "string" &&
        typeof exercise.category === "string" &&
        Array.isArray(exercise.muscle) &&
        typeof exercise.difficulty === "string";

}


async function loadExercises() {

    try {

        const response = await fetch(CONFIG.exerciseDatabase);

        if (!response.ok) {

            throw new Error("Exercise database unavailable.");

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

            throw new Error("Exercise database must contain an array.");

        }

        const validExercises = data.filter(validateExercise);

        if (!validExercises.length) {

            throw new Error("No valid exercises found.");

        }

        STATE.exercises = validExercises;

        notify("Exercise database loaded.");

    } catch (error) {

        console.warn("Using built-in exercise catalogue:", error);

        STATE.exercises = DEFAULT_EXERCISES;

    }

    renderExercises();

    generateRecommendations();

}


/* =========================================================
   12. EXERCISE RENDERING AND SEARCH
========================================================= */

function createExerciseCard(exercise) {

    const card = document.createElement("article");

    card.className = "exercise-card";

    const icon = escapeHTML(exercise.icon || "fa-dumbbell");

    card.innerHTML = `
        <div class="exercise-image">
            <i class="fa-solid ${icon}"></i>
        </div>

        <div class="exercise-info">

            <h3>${escapeHTML(exercise.name)}</h3>

            <p>${escapeHTML(exercise.description || "")}</p>

            <div class="exercise-meta">
                <span>${escapeHTML(exercise.category)}</span>
                <span>${escapeHTML(exercise.difficulty)}</span>
            </div>

            <p>
                ${Number(exercise.sets) || 3} sets ·
                ${Number(exercise.reps) || 10} reps
            </p>

            <button
                class="secondary-btn add-exercise-btn"
                data-id="${escapeHTML(exercise.id)}"
                type="button">
                <i class="fa-solid fa-plus"></i>
                Add to Routine
            </button>

        </div>
    `;

    return card;

}


function renderExerciseList(container, exercises) {

    if (!container) return;

    container.replaceChildren();

    if (!exercises.length) {

        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-magnifying-glass"></i>
                <p>No matching exercises found.</p>
            </div>
        `;

        return;

    }

    exercises.forEach(exercise => {

        container.appendChild(createExerciseCard(exercise));

    });

}


function renderExercises() {

    const search = DOM.exerciseSearch?.value.toLowerCase().trim() || "";

    const category = DOM.categoryFilter?.value || "all";

    const difficulty = DOM.difficultyFilter?.value || "all";

    const filtered = STATE.exercises.filter(exercise => {

        const matchesSearch =
            exercise.name.toLowerCase().includes(search) ||
            exercise.description?.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" ||
            exercise.category === category;

        const matchesDifficulty =
            difficulty === "all" ||
            exercise.difficulty === difficulty;

        return matchesSearch && matchesCategory && matchesDifficulty;

    });

    renderExerciseList(DOM.exerciseGrid, filtered);

}


function generateRecommendations() {

    if (!STATE.profile || !STATE.exercises.length) {

        renderExerciseList(DOM.recommendedExercises, []);

        return;

    }

    const profile = STATE.profile;

    const recommended = STATE.exercises.filter(exercise => {

        const goalMatch =
            !Array.isArray(exercise.goal) ||
            exercise.goal.includes(profile.fitnessGoal);

        const levelMatch =
            profile.fitnessLevel !== "beginner" ||
            exercise.difficulty === "beginner";

        const equipmentMatch =
            exercise.equipment === "bodyweight" ||
            profile.equipment === "gym" ||
            (
                profile.equipment === "dumbbells" &&
                exercise.equipment === "dumbbells"
            );

        return goalMatch && levelMatch && equipmentMatch;

    }).slice(0, 6);

    renderExerciseList(DOM.recommendedExercises, recommended);

}


/* =========================================================
   13. MUSCLE SELECTION
========================================================= */

function selectMuscle(muscle) {

    STATE.selectedMuscle = muscle;

    $$(".muscle-card").forEach(card => {

        card.classList.toggle(
            "active",
            card.dataset.muscle === muscle
        );

    });

    const matching = STATE.exercises.filter(exercise =>
        exercise.muscle.includes(muscle)
    );

    renderExerciseList(DOM.muscleExercises, matching);

}


function initializeMuscleExplorer() {

    DOM.muscleGrid?.addEventListener("click", event => {

        const card = event.target.closest("[data-muscle]");

        if (!card) return;

        selectMuscle(card.dataset.muscle);

    });

}


/* =========================================================
   14. WORKOUT ROUTINES
========================================================= */

function loadRoutines() {

    STATE.routines = Storage.get(STORAGE.routines, []);

    if (!Array.isArray(STATE.routines)) {

        STATE.routines = [];

    }

}


function saveRoutines() {

    Storage.save(STORAGE.routines, STATE.routines);

}


function addExerciseToRoutine(exerciseId) {

    const exercise = STATE.exercises.find(item =>
        String(item.id) === String(exerciseId)
    );

    if (!exercise) {

        notify("Exercise not found.", "error");

        return;

    }

    const name = exercise.name;

    const selectedRoutine = STATE.routines.find(
        routine => routine.id === STATE.selectedRoutineId
    );

    if (!selectedRoutine) {

        const routineName = window.prompt(
            "Enter a name for your new workout routine:",
            "My Workout"
        );

        if (!routineName || !routineName.trim()) return;

        const routine = {

            id: createId(),

            name: routineName.trim(),

            day: getDayName(),

            time: "",

            duration: CONFIG.defaultWorkoutDuration,

            notes: "",

            exercises: [],

            createdAt: new Date().toISOString()

        };

        STATE.routines.push(routine);

        STATE.selectedRoutineId = routine.id;

    }

    const routine = STATE.routines.find(
        item => item.id === STATE.selectedRoutineId
    );

    if (!routine) return;

    if (routine.exercises.some(item =>
        String(item.id) === String(exercise.id)
    )) {

        notify("Exercise already added to this routine.");

        return;

    }

    routine.exercises.push({

        id: exercise.id,

        name: exercise.name,

        sets: exercise.sets || 3,

        reps: exercise.reps || 10,

        duration: exercise.duration || 5

    });

    saveRoutines();

    renderRoutines();

    notify(`${name} added to your routine.`);

}


function createRoutine(event) {

    event.preventDefault();

    const name = DOM.routineName?.value.trim();

    const day = $("#routineDay")?.value;

    const time = $("#routineTime")?.value;

    const duration = Number($("#routineDuration")?.value || 30);

    const notes = $("#routineNotes")?.value.trim() || "";

    if (!name) {

        notify("Enter a routine name.", "error");

        return;

    }

    if (!Number.isFinite(duration) || duration < 5 || duration > 180) {

        notify("Enter a valid workout duration.", "error");

        return;

    }

    const routine = {

        id: createId(),

        name,

        day,

        time,

        duration,

        notes,

        exercises: [],

        createdAt: new Date().toISOString()

    };

    STATE.routines.push(routine);

    STATE.selectedRoutineId = routine.id;

    saveRoutines();

    renderRoutines();

    renderDailyRoutine();

    DOM.plannerForm?.reset();

    if ($("#routineDuration")) {

        $("#routineDuration").value = "30";

    }

    notify("Workout routine created successfully.");

}


function renderRoutines() {

    if (!DOM.routineGrid) return;

    DOM.routineGrid.replaceChildren();

    if (!STATE.routines.length) {

        DOM.routineGrid.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-calendar-plus"></i>
                <p>No routines created yet.</p>
            </div>
        `;

        return;

    }

    STATE.routines.forEach(routine => {

        const card = document.createElement("article");

        card.className = "routine-card";

        card.innerHTML = `
            <div>
                <h3>${escapeHTML(routine.name)}</h3>
                <p>${escapeHTML(routine.day)}</p>
                <p>${escapeHTML(routine.time || "Time not set")}</p>
                <p>${routine.exercises.length} exercises</p>
                <p>${Number(routine.duration) || 30} minutes</p>
            </div>

            <div>
                <button class="secondary-btn"
                    data-action="select"
                    data-id="${escapeHTML(routine.id)}"
                    type="button">
                    Select
                </button>

                <button class="icon-btn"
                    data-action="delete"
                    data-id="${escapeHTML(routine.id)}"
                    type="button"
                    aria-label="Delete routine">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

        DOM.routineGrid.appendChild(card);

    });

}


function initializePlanner() {

    loadRoutines();

    renderRoutines();

    DOM.plannerForm?.addEventListener("submit", createRoutine);

    DOM.createWorkoutBtn?.addEventListener("click", () => {

        window.location.hash = "planner";

        setTimeout(() => DOM.routineName?.focus(), 100);

    });

    DOM.routineGrid?.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = button.dataset.id;

        if (button.dataset.action === "select") {

            STATE.selectedRoutineId = id;

            renderDailyRoutine();

            notify("Routine selected.");

        }

        if (button.dataset.action === "delete") {

            if (!window.confirm("Delete this workout routine?")) return;

            STATE.routines = STATE.routines.filter(
                routine => routine.id !== id
            );

            if (STATE.selectedRoutineId === id) {

                STATE.selectedRoutineId = null;

            }

            saveRoutines();

            renderRoutines();

            renderDailyRoutine();

            notify("Routine deleted.");

        }

    });

}


/* =========================================================
   15. DAILY ROUTINE
========================================================= */

function getTodayRoutine() {

    const day = getDayName();

    const selected = STATE.routines.find(
        routine => routine.id === STATE.selectedRoutineId
    );

    if (selected) return selected;

    return STATE.routines.find(routine =>
        routine.day === day
    ) || null;

}


function loadDailyTasks() {

    return Storage.get(STORAGE.dailyTasks, {});

}


function saveDailyTasks(tasks) {

    Storage.save(STORAGE.dailyTasks, tasks);

}


function renderDailyRoutine() {

    if (!DOM.dailyExerciseList) return;

    const routine = getTodayRoutine();

    const tasks = loadDailyTasks();

    const date = todayKey();

    const completed = tasks[date] || [];

    DOM.dailyExerciseList.replaceChildren();

    if (!routine || !routine.exercises.length) {

        DOM.dailyExerciseList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-calendar-check"></i>
                <p>No exercises scheduled for today.</p>
                <a href="#planner">Create a routine and add exercises.</a>
            </div>
        `;

        updateDailyProgress(0, 0);

        return;

    }

    let completedCount = 0;

    routine.exercises.forEach(exercise => {

        const isCompleted = completed.includes(
            String(exercise.id)
        );

        if (isCompleted) completedCount++;

        const item = document.createElement("div");

        item.className =
            "daily-exercise-item" +
            (isCompleted ? " completed" : "");

        item.innerHTML = `
            <label>
                <input
                    type="checkbox"
                    data-exercise-id="${escapeHTML(exercise.id)}"
                    ${isCompleted ? "checked" : ""}
                >
                ${escapeHTML(exercise.name)}
            </label>

            <span>${exercise.sets} sets · ${exercise.reps} reps</span>
        `;

        DOM.dailyExerciseList.appendChild(item);

    });

    updateDailyProgress(completedCount, routine.exercises.length);

}


function updateDailyProgress(completed, total) {

    const percentage = total
        ? Math.round(completed / total * 100)
        : 0;

    if (DOM.dailyCompletion) {

        DOM.dailyCompletion.textContent = `${percentage}%`;

    }

    if (DOM.dailyProgressBar) {

        DOM.dailyProgressBar.style.width = `${percentage}%`;

    }

}


function initializeDailyRoutine() {

    DOM.dailyExerciseList?.addEventListener("change", event => {

        if (!event.target.matches("[data-exercise-id]")) return;

        const tasks = loadDailyTasks();

        const date = todayKey();

        tasks[date] = tasks[date] || [];

        const id = String(event.target.dataset.exerciseId);

        if (event.target.checked) {

            if (!tasks[date].includes(id)) {

                tasks[date].push(id);

            }

        } else {

            tasks[date] = tasks[date].filter(item => item !== id);

        }

        saveDailyTasks(tasks);

        renderDailyRoutine();

    });

    DOM.completeWorkoutBtn?.addEventListener("click", completeWorkout);

    renderDailyRoutine();

}


/* =========================================================
   16. WORKOUT TIMER
========================================================= */

function updateTimerDisplay() {

    if (DOM.timerDisplay) {

        DOM.timerDisplay.textContent =
            formatTime(STATE.timer.remaining);

    }

}


function stopTimer() {

    clearInterval(STATE.timer.interval);

    STATE.timer.interval = null;

    STATE.timer.running = false;

    STATE.timer.endTime = null;

}


function startTimer() {

    if (STATE.timer.running) return;

    if (STATE.timer.remaining <= 0) {

        STATE.timer.remaining = CONFIG.timerDuration;

    }

    STATE.timer.running = true;

    STATE.timer.endTime =
        Date.now() + STATE.timer.remaining * 1000;

    if (DOM.timerStartBtn) {

        DOM.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Running';

    }

    STATE.timer.interval = setInterval(() => {

        STATE.timer.remaining = Math.max(
            0,
            Math.ceil((STATE.timer.endTime - Date.now()) / 1000)
        );

        updateTimerDisplay();

        if (STATE.timer.remaining <= 0) {

            stopTimer();

            if (DOM.timerStartBtn) {

                DOM.timerStartBtn.innerHTML =
                    '<i class="fa-solid fa-play"></i> Start';

            }

            notify("Workout timer completed! Great job.");

        }

    }, 200);

}


function pauseTimer() {

    if (!STATE.timer.running) return;

    STATE.timer.remaining = Math.max(
        0,
        Math.ceil((STATE.timer.endTime - Date.now()) / 1000)
    );

    stopTimer();

    updateTimerDisplay();

    if (DOM.timerStartBtn) {

        DOM.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Resume';

    }

}


function resetTimer() {

    stopTimer();

    STATE.timer.remaining = CONFIG.timerDuration;

    updateTimerDisplay();

    if (DOM.timerStartBtn) {

        DOM.timerStartBtn.innerHTML =
            '<i class="fa-solid fa-play"></i> Start';

    }

}


function initializeTimer() {

    DOM.timerStartBtn?.addEventListener("click", startTimer);

    DOM.timerPauseBtn?.addEventListener("click", pauseTimer);

    DOM.timerResetBtn?.addEventListener("click", resetTimer);

    updateTimerDisplay();

}


/* =========================================================
   17. COMPLETE WORKOUT AND PROGRESS
========================================================= */

function completeWorkout() {

    const routine = getTodayRoutine();

    if (!routine || !routine.exercises.length) {

        notify("Create a routine and add exercises first.", "error");

        return;

    }

    const tasks = loadDailyTasks();

    const completed = tasks[todayKey()] || [];

    const allCompleted = routine.exercises.every(exercise =>
        completed.includes(String(exercise.id))
    );

    if (!allCompleted) {

        notify("Complete all exercises before finishing the workout.", "error");

        return;

    }

    const alreadyRecorded = STATE.progress.some(record =>
        record.date === todayKey() &&
        record.routineId === routine.id
    );

    if (alreadyRecorded) {

        notify("This workout has already been recorded today.");

        return;

    }

    const record = {

        id: createId(),

        routineId: routine.id,

        routineName: routine.name,

        date: todayKey(),

        duration: Number(routine.duration) || 30,

        exercises: routine.exercises.length,

        calories: 0,

        completedAt: new Date().toISOString()

    };

    STATE.progress.push(record);

    saveProgress();

    updateDashboard();

    renderCharts();

    updateAchievements();

    notify("Workout completed! Excellent work.");

}


function loadProgress() {

    STATE.progress = Storage.get(STORAGE.progress, []);

    if (!Array.isArray(STATE.progress)) {

        STATE.progress = [];

    }

}


function saveProgress() {

    Storage.save(STORAGE.progress, STATE.progress);

}


function updateDashboard() {

    const completed = STATE.progress.length;

    const minutes = STATE.progress.reduce(
        (sum, item) => sum + (Number(item.duration) || 0),
        0
    );

    const streak = calculateStreak();

    const values = {

        caloriesBurned: 0,

        workoutsCompleted: completed,

        activeMinutes: minutes,

        currentStreak: streak

    };

    Object.entries(values).forEach(([id, value]) => {

        const element = $(`#${id}`);

        if (element) {

            const unit =
                id === "activeMinutes" ? " min" :
                id === "currentStreak" ? " days" :
                "";

            element.textContent = `${value}${unit}`;

        }

    });

    renderTodayWorkout();

}


function renderTodayWorkout() {

    if (!DOM.todayWorkout) return;

    const routine = getTodayRoutine();

    DOM.todayWorkout.replaceChildren();

    if (!routine) {

        DOM.todayWorkout.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-calendar-check"></i>
                <p>No workout scheduled yet.</p>
                <a href="#planner">Create your workout</a>
            </div>
        `;

        return;

    }

    const card = document.createElement("div");

    card.className = "routine-card";

    card.innerHTML = `
        <div>
            <h3>${escapeHTML(routine.name)}</h3>
            <p>${escapeHTML(routine.day)} · ${routine.duration} minutes</p>
            <p>${routine.exercises.length} exercises</p>
        </div>

        <a href="#daily-routine" class="primary-btn">
            View Workout
        </a>
    `;

    DOM.todayWorkout.appendChild(card);

}


function calculateStreak() {

    const dates = new Set(
        STATE.progress.map(item => item.date)
    );

    if (!dates.size) return 0;

    let streak = 0;

    const date = new Date();

    if (!dates.has(todayKey())) {

        date.setDate(date.getDate() - 1);

    }

    while (dates.has(date.toLocaleDateString("en-CA"))) {

        streak++;

        date.setDate(date.getDate() - 1);

    }

    return streak;

}


/* =========================================================
   18. REMINDERS
========================================================= */

function loadReminders() {

    STATE.reminders = Storage.get(STORAGE.reminders, []);

    if (!Array.isArray(STATE.reminders)) {

        STATE.reminders = [];

    }

}


function saveReminders() {

    Storage.save(STORAGE.reminders, STATE.reminders);

}


function addReminder(event) {

    event.preventDefault();

    const title = $("#reminderTitle")?.value.trim();

    const time = $("#reminderTime")?.value;

    const repeat = $("#reminderDays")?.value || "once";

    if (!title || !time) {

        notify("Enter reminder title and time.", "error");

        return;

    }

    const reminder = {

        id: createId(),

        title,

        time,

        repeat,

        createdAt: new Date().toISOString(),

        lastTriggered: null

    };

    STATE.reminders.push(reminder);

    saveReminders();

    renderReminders();

    DOM.reminderForm?.reset();

    notify("Reminder saved successfully.");

}


function renderReminders() {

    if (!DOM.reminderList) return;

    DOM.reminderList.replaceChildren();

    if (!STATE.reminders.length) {

        DOM.reminderList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-bell"></i>
                <p>No reminders added yet.</p>
            </div>
        `;

        return;

    }

    STATE.reminders.forEach(reminder => {

        const item = document.createElement("div");

        item.className = "reminder-item";

        item.innerHTML = `
            <div>
                <strong>${escapeHTML(reminder.title)}</strong>
                <p>${escapeHTML(reminder.time)} · ${escapeHTML(reminder.repeat)}</p>
            </div>

            <button class="icon-btn"
                type="button"
                data-delete-reminder="${escapeHTML(reminder.id)}"
                aria-label="Delete reminder">
                <i class="fa-solid fa-trash"></i>
            </button>
        `;

        DOM.reminderList.appendChild(item);

    });

}


async function enableNotifications() {

    if (!("Notification" in window)) {

        notify("Notifications are not supported in this browser.", "error");

        return;

    }

    if (Notification.permission === "granted") {

        notify("Browser notifications are enabled.");

        return;

    }

    if (Notification.permission === "denied") {

        notify("Notifications are blocked in browser settings.", "error");

        return;

    }

    try {

        const permission = await Notification.requestPermission();

        notify(
            permission === "granted"
                ? "Notification permission granted."
                : "Notification permission not granted.",
            permission === "granted" ? "success" : "error"
        );

    } catch (error) {

        console.error(error);

        notify("Unable to request notification permission.", "error");

    }

}


function checkReminders() {

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const now = new Date();

    const currentTime =
        `${String(now.getHours()).padStart(2, "0")}:` +
        `${String(now.getMinutes()).padStart(2, "0")}`;

    const today = todayKey();

    STATE.reminders.forEach(reminder => {

        if (reminder.time !== currentTime) return;

        const alreadyTriggered =
            reminder.lastTriggered === today;

        if (alreadyTriggered) return;

        const weekday = getDayName();

        if (
            reminder.repeat === "weekdays" &&
            ["Saturday", "Sunday"].includes(weekday)
        ) {

            return;

        }

        if (
            reminder.repeat === "once" &&
            reminder.createdAt.slice(0, 10) !== today
        ) {

            return;

        }

        try {

            new Notification("FitTrack Pro Reminder", {
                body: reminder.title,
                icon: "./assets/icons/icon-192.png"
            });

            reminder.lastTriggered = today;

            saveReminders();

        } catch (error) {

            console.error("Notification error:", error);

        }

    });

}


function initializeReminders() {

    loadReminders();

    renderReminders();

    DOM.reminderForm?.addEventListener("submit", addReminder);

    DOM.enableNotificationsBtn?.addEventListener(
        "click",
        enableNotifications
    );

    DOM.notificationToggle?.addEventListener("click", () => {

        window.location.hash = "reminders";

    });

    DOM.reminderList?.addEventListener("click", event => {

        const button = event.target.closest("[data-delete-reminder]");

        if (!button) return;

        STATE.reminders = STATE.reminders.filter(
            item => item.id !== button.dataset.deleteReminder
        );

        saveReminders();

        renderReminders();

        notify("Reminder deleted.");

    });

    checkReminders();

    setInterval(checkReminders, CONFIG.reminderCheckInterval);

}


/* =========================================================
   19. PERSONAL RECORDS
========================================================= */

function loadRecords() {

    STATE.records = Storage.get(STORAGE.records, []);

    if (!Array.isArray(STATE.records)) {

        STATE.records = [];

    }

}


function saveRecords() {

    Storage.save(STORAGE.records, STATE.records);

}


function addPersonalRecord() {

    const exercise = DOM.recordExercise?.value.trim();

    const value = Number(DOM.recordValue?.value);

    if (!exercise || !Number.isFinite(value) || value <= 0) {

        notify("Enter a valid exercise and record value.", "error");

        return;

    }

    STATE.records.push({

        id: createId(),

        exercise,

        value,

        date: todayKey()

    });

    saveRecords();

    renderRecords();

    DOM.recordExercise.value = "";

    DOM.recordValue.value = "";

    notify("Personal record saved.");

}


function renderRecords() {

    if (!DOM.personalRecords) return;

    DOM.personalRecords.replaceChildren();

    if (!STATE.records.length) {

        DOM.personalRecords.textContent = "No personal records yet.";

        return;

    }

    STATE.records.forEach(record => {

        const item = document.createElement("div");

        item.className = "routine-card";

        item.textContent =
            `${record.exercise}: ${record.value} (${record.date})`;

        DOM.personalRecords.appendChild(item);

    });

}


/* =========================================================
   20. HEALTH HABITS
========================================================= */

function loadDailyHabit(key, fallback) {

    const data = Storage.get(key, {});

    return data[todayKey()] ?? fallback;

}


function saveDailyHabit(key, value) {

    const data = Storage.get(key, {});

    data[todayKey()] = value;

    Storage.save(key, data);

}


function initializeHabits() {

    updateHabitDisplay();

    DOM.addWaterBtn?.addEventListener("click", () => {

        const amount = loadDailyHabit(STORAGE.water, 0);

        if (amount >= CONFIG.waterGoal) {

            notify("Daily water tracking target reached.");

            return;

        }

        saveDailyHabit(STORAGE.water, amount + 1);

        updateHabitDisplay();

        notify("Water intake updated.");

    });

    DOM.saveSleepBtn?.addEventListener("click", () => {

        const hours = Number(DOM.sleepHours?.value);

        if (!Number.isFinite(hours) || hours < 0 || hours > 24) {

            notify("Enter valid sleep hours.", "error");

            return;

        }

        saveDailyHabit(STORAGE.sleep, hours);

        notify("Sleep data saved.");

    });

    DOM.saveStepsBtn?.addEventListener("click", () => {

        const steps = Number(DOM.dailySteps?.value);

        if (!Number.isInteger(steps) || steps < 0) {

            notify("Enter a valid step count.", "error");

            return;

        }

        saveDailyHabit(STORAGE.steps, steps);

        notify("Daily steps saved.");

    });

}


function updateHabitDisplay() {

    if (DOM.waterAmount) {

        DOM.waterAmount.textContent =
            loadDailyHabit(STORAGE.water, 0);

    }

    if (DOM.sleepHours) {

        DOM.sleepHours.value =
            loadDailyHabit(STORAGE.sleep, "");

    }

    if (DOM.dailySteps) {

        DOM.dailySteps.value =
            loadDailyHabit(STORAGE.steps, "");

    }

}


/* =========================================================
   21. ACHIEVEMENTS
========================================================= */

const ACHIEVEMENT_DEFINITIONS = [

    {
        id: "first-workout",
        title: "First Workout",
        description: "Complete your first workout.",
        requirement: progress => progress.length >= 1
    },

    {
        id: "consistency",
        title: "Consistency",
        description: "Maintain a 7-day workout streak.",
        requirement: progress => calculateStreak() >= 7
    },

    {
        id: "fitness-champion",
        title: "Fitness Champion",
        description: "Complete 30 workouts.",
        requirement: progress => progress.length >= 30
    },

    {
        id: "weekly-warrior",
        title: "Weekly Warrior",
        description: "Complete at least 5 workouts in a week.",
        requirement: progress => {

            const weekAgo = new Date();

            weekAgo.setDate(weekAgo.getDate() - 7);

            return progress.filter(item =>
                new Date(item.completedAt) >= weekAgo
            ).length >= 5;

        }
    }

];


function updateAchievements() {

    STATE.achievements = Storage.get(
        STORAGE.achievements,
        []
    );

    const unlocked = new Set(STATE.achievements);

    ACHIEVEMENT_DEFINITIONS.forEach(achievement => {

        if (
            !unlocked.has(achievement.id) &&
            achievement.requirement(STATE.progress)
        ) {

            unlocked.add(achievement.id);

            notify(`Achievement unlocked: ${achievement.title}!`);

        }

    });

    STATE.achievements = Array.from(unlocked);

    Storage.save(STORAGE.achievements, STATE.achievements);

    renderAchievements();

}


function renderAchievements() {

    if (!DOM.achievementGrid) return;

    const cards = $$(".achievement-card", DOM.achievementGrid);

    cards.forEach((card, index) => {

        const definition = ACHIEVEMENT_DEFINITIONS[index];

        if (!definition) return;

        const isUnlocked =
            STATE.achievements.includes(definition.id);

        card.classList.toggle("unlocked", isUnlocked);

        const status = $(".achievement-status", card);

        if (status) {

            status.textContent =
                isUnlocked ? "Unlocked" : "Locked";

        }

    });

}


/* =========================================================
   22. ANALYTICS CHARTS
========================================================= */

function getLastSevenDays() {

    const labels = [];

    const counts = [];

    for (let offset = 6; offset >= 0; offset--) {

        const date = new Date();

        date.setDate(date.getDate() - offset);

        const key = date.toLocaleDateString("en-CA");

        labels.push(
            date.toLocaleDateString("en-IN", {
                weekday: "short"
            })
        );

        counts.push(
            STATE.progress.filter(item =>
                item.date === key
            ).length
        );

    }

    return { labels, counts };

}


function renderCharts() {

    if (typeof Chart === "undefined") return;

    const weekly = getLastSevenDays();

    if (DOM.weeklyWorkoutChart) {

        STATE.charts.weekly?.destroy();

        STATE.charts.weekly = new Chart(
            DOM.weeklyWorkoutChart,
            {
                type: "bar",

                data: {
                    labels: weekly.labels,

                    datasets: [{
                        label: "Completed Workouts",
                        data: weekly.counts,
                        backgroundColor: "#8b5cf6",
                        borderRadius: 7
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: true,

                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                precision: 0
                            }
                        }
                    },

                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            }
        );

    }

    if (DOM.workoutDistributionChart) {

        STATE.charts.distribution?.destroy();

        const distribution = {};

        STATE.progress.forEach(record => {

            const name = record.routineName || "Other";

            distribution[name] =
                (distribution[name] || 0) + 1;

        });

        const labels = Object.keys(distribution);

        const values = Object.values(distribution);

        STATE.charts.distribution = new Chart(
            DOM.workoutDistributionChart,
            {
                type: "doughnut",

                data: {
                    labels: labels.length ? labels : ["No data"],

                    datasets: [{
                        data: values.length ? values : [1],

                        backgroundColor: [
                            "#8b5cf6",
                            "#22c55e",
                            "#fb923c",
                            "#ec4899",
                            "#38bdf8",
                            "#facc15"
                        ],

                        borderWidth: 0
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: true,

                    plugins: {
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            }
        );

    }

}


/* =========================================================
   23. EXERCISE EVENT DELEGATION
========================================================= */

function initializeExerciseEvents() {

    DOM.exerciseSearch?.addEventListener(
        "input",
        renderExercises
    );

    DOM.categoryFilter?.addEventListener(
        "change",
        renderExercises
    );

    DOM.difficultyFilter?.addEventListener(
        "change",
        renderExercises
    );

    document.addEventListener("click", event => {

        const button = event.target.closest(".add-exercise-btn");

        if (!button) return;

        addExerciseToRoutine(button.dataset.id);

    });

}


/* =========================================================
   24. DATA EXPORT
========================================================= */

function exportApplicationData() {

    const backup = {

        application: CONFIG.appName,

        version: "1.0",

        exportedAt: new Date().toISOString(),

        data: Storage.getAll()

    };

    const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "fittrack-pro-backup.json";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    notify("Your fitness data export has started.");

}


/* =========================================================
   25. DATA RESET
========================================================= */

function resetApplicationData() {

    const confirmed = window.confirm(
        "Are you sure you want to reset all FitTrack Pro data? This cannot be undone."
    );

    if (!confirmed) return;

    Storage.clearAll();

    stopTimer();

    window.location.reload();

}


function initializeSettings() {

    DOM.exportDataBtn?.addEventListener(
        "click",
        exportApplicationData
    );

    DOM.resetDataBtn?.addEventListener(
        "click",
        resetApplicationData
    );

}


/* =========================================================
   26. GLOBAL ROUTINE AND WORKOUT EVENTS
========================================================= */

function initializeGlobalEvents() {

    DOM.saveRecordBtn?.addEventListener(
        "click",
        addPersonalRecord
    );

    DOM.createWorkoutBtn?.addEventListener("click", () => {

        window.location.hash = "planner";

        setTimeout(() => DOM.routineName?.focus(), 100);

    });

}


/* =========================================================
   27. APPLICATION INITIALIZATION
========================================================= */

async function initializeApp() {

    console.log("FitTrack Pro initializing...");

    try {

        initializeDates();

        initializeNavigation();

        initializeTheme();

        initializeProfile();

        initializeTimer();

        initializePlanner();

        initializeDailyRoutine();

        initializeReminders();

        initializeHabits();

        initializeSettings();

        initializeGlobalEvents();

        loadProgress();

        loadRecords();

        updateDashboard();

        renderRecords();

        updateAchievements();

        initializeMuscleExplorer();

        initializeExerciseEvents();

        await loadExercises();

        renderRoutines();

        renderDailyRoutine();

        renderCharts();

        updateDashboard();

        console.log("FitTrack Pro initialized successfully.");

    } catch (error) {

        console.error("Application initialization failed:", error);

        notify(
            "Some application features could not be initialized.",
            "error"
        );

    }

}


/* =========================================================
   28. START APPLICATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    initializeApp
);
