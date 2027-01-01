const year = document.querySelector("#currentYear");
const thisYear = new Date();
year.innerHTML = `©${thisYear.getFullYear()} SI Yoon Designs`;

const hamburgerBtn = document.querySelector("#hamburger");
const navigation = document.querySelector("nav");

hamburgerBtn.addEventListener("click", () => {
    const nowOpen = navigation.classList.toggle("open");
    hamburgerBtn.classList.toggle("open");
    hamburgerBtn.setAttribute("aria-expanded", nowOpen);

    if (nowOpen) {
        hamburgerBtn.textContent = "x";
    }
    else {
        hamburgerBtn.textContent = "☰";
    }

});

function closeNavMenu() {
    navigation.classList.remove("open");
    hamburgerBtn.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
    hamburgerBtn.textContent = "☰"
}


// for the text-size slider
const slider = document.getElementById("text-size-slider");
const smallBtn = document.querySelector(".size-small"); // never try to target a class with getElementById. It literally can't do that
const largeBtn = document.querySelector(".size-large");
const readerText = document.querySelector(".reader-text");
const readerSection = document.querySelector(".reader");

function updateFontSize() {
    const size = `${slider.value}px`;
    readerText.style.fontSize = size;
}

slider.addEventListener("input", updateFontSize);

smallBtn.addEventListener("click", () => {
    slider.stepDown(2);
    updateFontSize();
});

largeBtn.addEventListener("click", () => {
    slider.stepUp(2);
    updateFontSize();
});

updateFontSize();


// for light mode dark mode toggle
const modeButton = document.querySelector(".mode-button");
const STORAGE_MODEKEY = "theme";

function applyTheme(theme) {
    let isLight = false;
    if (theme === "light") {
        isLight = true;
    }
    else {
        isLight = false;
    }

    if (isLight) {
        document.body.classList.add("light-mode");
    }
    else {
        document.body.classList.remove("light-mode");
    }

    localStorage.setItem(STORAGE_MODEKEY, theme);

    if (modeButton) {
        if (isLight) {
            modeButton.setAttribute("aria-pressed", "true");
            modeButton.textContent = "다크 모드"
        }
        else {
            modeButton.setAttribute("aria-pressed", "false");
            modeButton.textContent = "라이트 모드";
        }
    }
}

const savedTheme = localStorage.getItem(STORAGE_MODEKEY);
if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
}
else {
    applyTheme("dark");
}

if (modeButton) {
    modeButton.addEventListener("click", () => {
        let nextTheme;
        if (document.body.classList.contains("light-mode")) {
            nextTheme = "dark";
        }
        else {
            nextTheme = "light";
        }
        applyTheme(nextTheme);
    })
}


// for the hide-eng toggle
const HIDE_ENG_STORAGE_KEY = "hide_eng_grammar";
const toggleEngBtn = document.getElementById("toggle-eng");

function applyEngState(isHidden) {
    document.body.classList.toggle("hide-eng", isHidden);
    if (toggleEngBtn) {
        toggleEngBtn.textContent = isHidden ? "영어 보기" : "영어 숨기기";
        toggleEngBtn.setAttribute("aria-pressed", String(isHidden));
    }
}

let savedHideEng = "false";
if (localStorage.getItem(HIDE_ENG_STORAGE_KEY) === "true") {
    savedHideEng = true;
}
else {
    savedHideEng = false;
}


// handles startup read* and click listener
if (toggleEngBtn) {
    applyEngState(savedHideEng);

    toggleEngBtn.addEventListener("click", () => {
        const isNowHidden = !document.body.classList.contains("hide-eng");
        localStorage.setItem(HIDE_ENG_STORAGE_KEY, String(isNowHidden));
        applyEngState(isNowHidden);
    })
}


const grammarButtons = document.querySelectorAll("button[data-grammar]");
// turn off all buttons, then turn on the one that matches
function setActiveGroupButton(groupKey) {
    grammarButtons.forEach((btn) => {
        if (btn.dataset.grammar === groupKey) { // .dataset.grammar = HTML data-grammar. btn.dataset.grammar give string "group-1"
            btn.classList.toggle("active");
            btn.setAttribute("aria-pressed", "true"); // requires a string as its second argument, so String(isActive) turns true into "true" for example
        }
        else {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        }
    });
}

function openGroup() {
    closeNavMenu();
    readerSection.hidden = false;
    requestAnimationFrame(() => {       // requestAnimationFrame(fn): "Run this synced to the display’s next update cycle"
        readerSection.classList.add("is-open");
    });
    readerSection.scrollTop = 0; // .scrollTop = 0; For fixed full-screen overlay (position: fixed; overflow-y: auto;). 
    // In my reader, it saves the user from hunting down the.reader section after clicking a speaker button—or jumping back up to the buttons after hitting X. 
}

function closeGroup() {
    console.log("value of grammarButtons:", grammarButtons);
    readerSection.classList.remove("is-open");

    grammarButtons.forEach((btn) => {
        btn.classList.remove("active"); // clears .active
        btn.setAttribute("aria-pressed", "false");

    });
    document.querySelector(".grammar-groups")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const closeReader = document.querySelector(".close-reader");
closeReader?.addEventListener("click", closeGroup);

const grammarContent = document.querySelector("#grammar-content");

let data;
let groups;
async function loadGrammar() {
    const response = await fetch("./data/grammar.json");  //fetch requests the file. the first await pauses until the reply arrives and collects it. = stores the reply into response
    data = await response.json(); //.json() parses the reply's body stored in response. await pauses the function until .json() is finished then the = stores the result in data
    console.log(data);
}

console.log(groups);

function showGroups(groups) {
    grammarContent.textContent = "";

    for (const group of groups) {
        const heading = document.createElement("h2");

        heading.textContent = group.title;
        grammarContent.append(heading);


        for (const item of group.patterns) {
            const card = document.createElement("article");

            const expr = document.createElement("h3");
            expr.textContent = item.expression;
            expr.classList.add("expr")

            const explan = document.createElement("p");
            explan.classList.add("explan");
            explan.textContent = item.explanation;
            card.append(expr, explan);

            for (const sentence of item.sentences) {
                const exampleKo = document.createElement("p");
                exampleKo.textContent = sentence.exampleKo;
                exampleKo.classList.add("ko");
                const exampleEn = document.createElement("p");
                exampleEn.textContent = sentence.exampleEn;
                exampleEn.classList.add("en");
                card.append(exampleKo, exampleEn);
                if (sentence.note) {
                    console.log("these should havea span:", sentence);
                    const aNote = document.createElement("span");
                    aNote.textContent = sentence.note;
                    aNote.classList.add("note");

                    exampleKo.prepend(aNote);
                }
            }
            grammarContent.append(card);
        }
    }
}

loadGrammar();
// Listen for clicks on every grammar button
grammarButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const singleGroup = btn.dataset.grammar;
        const match = data.groups.find((group) =>
            group.key === `group-${singleGroup}`);
        setActiveGroupButton(singleGroup);
        if (match) {
            console.log("clicked:", singleGroup);
            console.log("match:", match);
            console.log("keys:", data.groups.map((group) => group.key));
            showGroups([match]);
            openGroup();
        }
        else {
            openGroup();
            grammarContent.textContent = "Coming soon";
            console.log("To be added")
        }
    });
});
// if ("serviceWorker" in navigator) {
//     navigator.serviceWorker.register("./sw.js");
// }

