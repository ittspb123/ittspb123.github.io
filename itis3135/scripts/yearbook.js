"use strict";

/*
  yearbook.js
  Fetches every classmate's introduction from the class API and builds a
  yearbook: a spotlight card, a search box, a sort menu, and one card per
  classmate with their photo, name, mascot, quote, and website.
  All text is added with textContent, so nothing a classmate typed can run
  as code on this page.
*/

const API_URL = "https://intro-form.tommyhost.ing/";

const spotlightHeading = document.getElementById("spotlight-heading");
const spotlightCard = document.getElementById("spotlight-card");
const randomButton = document.getElementById("random-button");
const searchInput = document.getElementById("yearbook-search");
const sortSelect = document.getElementById("yearbook-sort");
const statusLine = document.getElementById("yearbook-status");
const grid = document.getElementById("yearbook-grid");

// Every classmate, after cleaning up the raw API data
let classmates = [];

/* ---------- Clean up the data ---------- */

// Returns trimmed text, or "" if the value is missing or not text
function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Only embedded pictures (data:image/...) are used. A relative path like
// images/me.jpg points at the classmate's own site and would cause a
// "not found" error here, so those classmates get their initials instead.
function cleanPicture(value) {
  const picture = cleanText(value);
  return picture.startsWith("data:image/") ? picture : "";
}

// Only secure https links are used, so no "mixed content" warnings show up
function cleanLink(value) {
  const link = cleanText(value);
  return link.startsWith("https://") ? link : "";
}

// Keeps a timestamp only if it is a real date, so a broken one can't
// end up ranked as the "newest" submission
function cleanTime(value) {
  const time = cleanText(value);
  return time && !Number.isNaN(new Date(time).getTime()) ? time : "";
}

// Turns one raw API record into the fields this page uses
function makeClassmate(username, record) {
  const intro = record && typeof record.introductionData === "object" &&
    record.introductionData !== null ? record.introductionData : {};

  const firstName = cleanText(intro.firstName) || username;
  const lastName = cleanText(intro.lastName);

  return {
    username: username,
    firstName: firstName,
    middleName: cleanText(intro.middleName),
    nickname: cleanText(intro.nickname),
    lastName: lastName,
    divider: cleanText(intro.prettyNameDivider) || "~",
    adjective: cleanText(intro.adjectives),
    animal: cleanText(intro.animal),
    picture: cleanPicture(intro.img),
    pictureAlt: cleanText(intro.pictureAlt),
    quote: cleanText(intro.quote),
    quoteAuthor: cleanText(intro.quoteAuthor),
    website: cleanLink(record && record.baseSiteUrl),
    lastUpdated: cleanTime(record && record.lastUpdated)
  };
}

// A record is only worth a card if it has introduction data with a name
function hasIntroduction(record) {
  const intro = record && record.introductionData;
  return typeof intro === "object" && intro !== null &&
    Boolean(cleanText(intro.firstName) || cleanText(intro.lastName));
}

/* ---------- Build the cards ---------- */

// e.g. Precious M. Bikusa, or Jordan "Jo" A. Smith
function fullName(person) {
  const parts = [person.firstName];
  if (person.nickname) {
    parts.push("\"" + person.nickname + "\"");
  }
  if (person.middleName) {
    parts.push(person.middleName);
  }
  if (person.lastName) {
    parts.push(person.lastName);
  }
  return parts.join(" ");
}

// e.g. "~ Patient Beaver", using the classmate's own divider
function mascotLine(person) {
  const mascot = [person.adjective, person.animal].filter(Boolean).join(" ");
  return mascot ? person.divider + " " + mascot : "";
}

function initialsOf(person) {
  const first = person.firstName.charAt(0);
  const last = person.lastName.charAt(0);
  return (first + last).toUpperCase();
}

// e.g. "Added Dec 7, 2026"
function addedLine(person) {
  const date = new Date(person.lastUpdated);
  if (!person.lastUpdated || Number.isNaN(date.getTime())) {
    return "";
  }
  return "Added " + date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// The photo, or a circle with the classmate's initials if there is no photo
function makePhoto(person) {
  const figure = document.createElement("figure");

  if (person.picture) {
    const img = document.createElement("img");
    img.src = person.picture;
    img.alt = person.pictureAlt || "Photo of " + fullName(person);
    img.width = 220;
    img.height = 220;
    img.loading = "lazy";
    figure.appendChild(img);
  } else {
    const initials = document.createElement("p");
    initials.className = "initials";
    initials.textContent = initialsOf(person);
    initials.setAttribute("aria-label", "No photo for " + fullName(person));
    figure.appendChild(initials);
  }

  return figure;
}

function makeCard(person) {
  const card = document.createElement("article");
  card.className = "classmate-card";

  const name = document.createElement("h4");
  name.className = "classmate-name";
  name.textContent = fullName(person);

  card.append(makePhoto(person), name);

  const mascotText = mascotLine(person);
  if (mascotText) {
    const mascot = document.createElement("p");
    mascot.className = "mascot";
    mascot.textContent = mascotText;
    card.appendChild(mascot);
  }

  if (person.quote) {
    const quote = document.createElement("blockquote");
    quote.append("\"" + person.quote + "\"");
    if (person.quoteAuthor) {
      quote.append(document.createElement("br"), "~ " + person.quoteAuthor);
    }
    card.appendChild(quote);
  }

  const added = addedLine(person);
  if (added) {
    const addedText = document.createElement("p");
    addedText.className = "added";
    addedText.textContent = added;
    card.appendChild(addedText);
  }

  if (person.website) {
    const linkLine = document.createElement("p");
    const link = document.createElement("a");
    link.href = person.website;
    link.textContent = "Visit " + person.firstName + "'s site";
    link.target = "_blank";
    link.rel = "noopener";
    linkLine.appendChild(link);
    card.appendChild(linkLine);
  }

  return card;
}

/* ---------- Spotlight ---------- */

function showSpotlight(heading, person) {
  spotlightHeading.textContent = heading;
  spotlightCard.innerHTML = "";
  spotlightCard.appendChild(makeCard(person));
}

// The classmate with the latest lastUpdated time. ISO times like
// "2026-11-03T19:32:51" sort correctly as plain text.
function newestClassmate() {
  return classmates.reduce((newest, person) =>
    person.lastUpdated > newest.lastUpdated ? person : newest);
}

function showRandomClassmate() {
  const current = spotlightCard.querySelector("h4");
  const currentName = current ? current.textContent : "";

  // Leave out whoever is showing now, so the same person isn't picked twice
  // in a row (unless they are the only one)
  const others = classmates.filter((person) => fullName(person) !== currentName);
  const choices = others.length > 0 ? others : classmates;

  const pick = choices[Math.floor(Math.random() * choices.length)];
  showSpotlight("Random Classmate", pick);
}

/* ---------- Search and sort ---------- */

const SORTERS = {
  last: (a, b) => (a.lastName || a.firstName).localeCompare(b.lastName || b.firstName),
  first: (a, b) => a.firstName.localeCompare(b.firstName),
  mascot: (a, b) => (a.animal || "~").localeCompare(b.animal || "~"),
  newest: (a, b) => b.lastUpdated.localeCompare(a.lastUpdated)
};

function matchesSearch(person, search) {
  const searchable = [
    fullName(person),
    person.username,
    person.adjective,
    person.animal,
    person.quote,
    person.quoteAuthor
  ].join(" ").toLowerCase();
  return searchable.includes(search);
}

function showGrid() {
  const search = searchInput.value.trim().toLowerCase();
  const shown = classmates
    .filter((person) => matchesSearch(person, search))
    .sort(SORTERS[sortSelect.value]);

  grid.innerHTML = "";
  shown.forEach((person) => grid.appendChild(makeCard(person)));

  if (shown.length === 0) {
    statusLine.textContent = "No classmates match \"" + searchInput.value.trim() + "\".";
  } else {
    statusLine.textContent = "Showing " + shown.length + " of " +
      classmates.length + " classmates.";
  }
}

/* ---------- Load the class ---------- */

async function loadYearbook() {
  randomButton.disabled = true;
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("The server answered with status " + response.status + ".");
    }
    const all = await response.json();

    classmates = Object.keys(all)
      .filter((username) => hasIntroduction(all[username]))
      .map((username) => makeClassmate(username, all[username]));

    if (classmates.length === 0) {
      statusLine.textContent = "No classmates have submitted an introduction yet.";
      spotlightCard.textContent = "Check back soon!";
      return;
    }

    showSpotlight("Newest Arrival", newestClassmate());
    showGrid();
    randomButton.disabled = false;
  } catch (error) {
    // Shown on the page instead of the console, so the console stays clean
    // error.message names the cause (e.g. "Failed to fetch"), which helps
    // tell a blocked request apart from a server problem
    statusLine.textContent = "Sorry, the class introductions could not be loaded right now (" +
      error.message + "). Please refresh the page to try again.";
    spotlightCard.textContent = "";
  }
}

/* ---------- Event listeners ---------- */

randomButton.addEventListener("click", showRandomClassmate);
searchInput.addEventListener("input", showGrid);
sortSelect.addEventListener("change", showGrid);

loadYearbook();
