"use strict";
 
/*
  introduction.js
  Turns the Introduction Form into a finished introduction page.
  The result is built to match introduction.html exactly.
*/
 
const DEFAULT_IMAGE = "images/precious_bikusa.jpg";
 
const formElement = document.getElementById("intro-form");
const formHeading = document.getElementById("form-heading");
const coursesBox = document.getElementById("courses");
const resultBox = document.getElementById("intro-result");
const addCourseButton = document.getElementById("add-course");
const clearButton = document.getElementById("clear-button");
const outputBox = document.getElementById("generated-output");
 
// Saved once so Reset can bring back the original five courses
const defaultCoursesHTML = coursesBox.innerHTML;
 
// Saved the first time it is needed, because the footer loads after this script
let defaultFooterLinksHTML = null;
 
/* ---------- Courses: add and delete ---------- */
 
function makeCourseInput(labelText, name, placeholder) {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "text";
  input.name = name;
  input.placeholder = placeholder;
  input.required = true;
  label.append(labelText + " ", input);
  return label;
}
 
function addCourse() {
  const course = document.createElement("fieldset");
  course.className = "course";
 
  const legend = document.createElement("legend");
  legend.textContent = "Course";
 
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-course";
  deleteButton.textContent = "Delete Course";
 
  course.append(
    legend,
    makeCourseInput("Department", "department", "e.g. ITIS"),
    makeCourseInput("Number", "courseNumber", "e.g. 3135"),
    makeCourseInput("Name", "courseTitle", "e.g. Front-End Web Application Development"),
    makeCourseInput("Reason", "reasonForTaking", "Why you are taking it"),
    deleteButton
  );
 
  coursesBox.appendChild(course);
  course.querySelector("input").focus();
}
 
// One listener handles every Delete Course button, including new ones
coursesBox.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-course")) {
    event.target.closest(".course").remove();
  }
});
 
addCourseButton.addEventListener("click", addCourse);
 
/* ---------- Validation ---------- */
 
function alertCourses() {
  addCourseButton.setCustomValidity("Please add at least one course.");
  addCourseButton.reportValidity();
  setTimeout(() => addCourseButton.setCustomValidity(""), 2000);
}
 
function validateForm() {
  if (coursesBox.querySelectorAll(".course").length === 0) {
    alertCourses();
    return false;
  }
  // Shows the browser's message on the first empty required field
  return formElement.reportValidity();
}
 
/* ---------- Gather the data (same keys as the class data model) ---------- */
 
function getValue(id) {
  return document.getElementById(id).value.trim();
}
 
function gatherData() {
  const pictureInput = document.getElementById("picture");
  const uploaded = pictureInput.files && pictureInput.files[0];
 
  return {
    firstName: getValue("first-name"),
    middleName: getValue("middle-name"),
    nickname: getValue("nickname"),
    lastName: getValue("last-name"),
    acknowledgment: getValue("acknowledgment"),
    acknowledgmentDate: getValue("acknowledgment-date"),
    prettyNameDivider: getValue("divider"),
    adjectives: getValue("adjective"),
    animal: getValue("animal"),
    // Uses the uploaded picture if there is one, otherwise my default picture
    img: uploaded ? URL.createObjectURL(uploaded) : DEFAULT_IMAGE,
    pictureAlt: getValue("picture-alt"),
    caption: getValue("caption"),
    personalInfo: {
      statement: getValue("statement"),
      personalBackground: getValue("personal-background"),
      professionalBackground: getValue("professional-background"),
      academicBackground: getValue("academic-background"),
      primaryWorkComputer: getValue("primary-computer"),
      primaryWorkLocation: getValue("primary-location"),
      alternateComputerLocation: getValue("alternate-computer")
    },
    courses: Array.from(coursesBox.querySelectorAll(".course")).map((course) => ({
      department: course.querySelector("[name='department']").value.trim(),
      courseNumber: course.querySelector("[name='courseNumber']").value.trim(),
      courseTitle: course.querySelector("[name='courseTitle']").value.trim(),
      reasonForTaking: course.querySelector("[name='reasonForTaking']").value.trim()
    })),
    quote: getValue("quote"),
    quoteAuthor: getValue("quote-author"),
    funnyItem: getValue("funny-item"),
    somethingToShare: getValue("something-to-share"),
    footerLinks: Array.from(formElement.querySelectorAll(".footer-link")).map((input) => ({
      label: input.name,
      url: input.value.trim()
    }))
  };
}
 
// Rebuilds the footer's profile links from the form
function updateFooterLinks(links) {
  const nav = document.querySelector("footer nav[aria-label='Profile links']");
  if (!nav) {
    return;
  }
  if (defaultFooterLinksHTML === null) {
    defaultFooterLinksHTML = nav.innerHTML;
  }
  nav.innerHTML = "";
  links.forEach((link, index) => {
    if (index > 0) {
      nav.append(" | ");
    }
    const a = document.createElement("a");
    a.href = link.url;
    a.textContent = link.label;
    nav.appendChild(a);
  });
}
 
/* ---------- Reset and clear ---------- */

// One generated-code section per format, so clicking a Generate button again
// updates its text area instead of stacking copies
const outputSections = {};

// Removes every generated text area
function clearOutputs() {
  outputBox.innerHTML = "";
  Object.keys(outputSections).forEach((format) => {
    delete outputSections[format];
  });
}

 
// Brings the form back to my original values, including the five courses
function resetForm() {
  formElement.reset();
  coursesBox.innerHTML = defaultCoursesHTML;
}
 
// After Submit: removes the result and shows a fresh form again
function startOver() {
  resultBox.innerHTML = "";
  const nav = document.querySelector("footer nav[aria-label='Profile links']");
  if (nav && defaultFooterLinksHTML !== null) {
    nav.innerHTML = defaultFooterLinksHTML;
  }
  resetForm();
  clearOutputs();
  formHeading.hidden = false;
  formElement.hidden = false;
  window.scrollTo(0, 0);
}
 
// Empties every field so only the placeholders show
function clearForm() {
  Array.from(formElement.querySelectorAll("input, textarea")).forEach((field) => {
    field.value = "";
  });
}
 
/* ---------- Build the introduction page ---------- */
 
// Makes a bullet like: <li><strong>Label:</strong> text</li>
function makeBullet(label, text) {
  const li = document.createElement("li");
  const strong = document.createElement("strong");
  strong.textContent = label + ":";
  li.append(strong, " " + text);
  return li;
}
 
// Builds the introduction elements (without the reset link).
// Used by Submit to show the page and by Generate HTML to print the code.
function makeIntroductionElements(data) {
  // Name line, e.g. Precious M. Bikusa ~ Patient Beaver
  const nameParts = [data.firstName];
  if (data.nickname) {
    nameParts.push("\"" + data.nickname + "\"");
  }
  if (data.middleName) {
    nameParts.push(data.middleName);
  }
  nameParts.push(data.lastName);
 
  const nameLine = document.createElement("h6");
  nameLine.textContent = nameParts.join(" ") + " " + data.prettyNameDivider +
    " " + data.adjectives + " " + data.animal;
 
  // Picture and caption
  const figure = document.createElement("figure");
  const img = document.createElement("img");
  img.src = data.img;
  img.alt = data.pictureAlt;
  img.width = 260;
  img.height = 260;
  const figcaption = document.createElement("figcaption");
  figcaption.textContent = data.caption;
  figure.append(img, figcaption);
 
  // Personal statement
  const statement = document.createElement("p");
  statement.textContent = data.personalInfo.statement;
 
  // Main bullets
  const info = data.personalInfo;
  const list = document.createElement("ul");
  list.append(
    makeBullet("Personal Background", info.personalBackground),
    makeBullet("Professional Background", info.professionalBackground),
    makeBullet("Academic Background", info.academicBackground),
    makeBullet("Primary Work Computer", info.primaryWorkComputer),
    makeBullet("Primary Work Location", info.primaryWorkLocation),
    makeBullet("Alternate Computer & Location", info.alternateComputerLocation)
  );
 
  // Courses bullet with a numbered sub-list
  const coursesItem = document.createElement("li");
  const coursesLabel = document.createElement("strong");
  coursesLabel.textContent = "Courses I'm Taking, & Why:";
  const courseList = document.createElement("ol");
  data.courses.forEach((course) => {
    const li = document.createElement("li");
    li.textContent = course.department + course.courseNumber + " - " +
      course.courseTitle + ": " + course.reasonForTaking;
    courseList.appendChild(li);
  });
  coursesItem.append(coursesLabel, " ", courseList);
  list.appendChild(coursesItem);
 
  // Optional bullets only show up when they are filled in
  if (data.funnyItem) {
    list.appendChild(makeBullet("Funny Thing", data.funnyItem));
  }
  if (data.somethingToShare) {
    list.appendChild(makeBullet("Something to Remember Me By", data.somethingToShare));
  }
 
  // Quote
  const quote = document.createElement("blockquote");
  quote.append(
    "\"" + data.quote + "\"",
    document.createElement("br"),
    "~ " + data.quoteAuthor
  );
 
  return [nameLine, figure, statement, list, quote];
}

function buildIntroduction(data) {
  resultBox.innerHTML = "";

  // Reset link at the bottom so the visitor can start again
  const resetParagraph = document.createElement("p");
  const resetLink = document.createElement("a");
  resetLink.href = "#";
  resetLink.textContent = "Reset the form and start over";
  resetLink.addEventListener("click", (event) => {
    event.preventDefault();
    startOver();
  });
  resetParagraph.appendChild(resetLink);
 
  resultBox.append(...makeIntroductionElements(data), resetParagraph);
  updateFooterLinks(data.footerLinks);
}
 
/* ---------- Generate HTML, JSON, and XML code ---------- */

// The picture path to show in code. An uploaded picture only has a temporary
// browser address, so the code uses images/ plus its file name instead.
function getPicturePathForCode() {
  const pictureInput = document.getElementById("picture");
  const uploaded = pictureInput.files && pictureInput.files[0];
  return uploaded ? "images/" + uploaded.name : DEFAULT_IMAGE;
}

// The same data as gatherData, but with a picture path that makes sense in code
function gatherDataForCode() {
  const data = gatherData();
  if (data.img.startsWith("blob:")) {
    URL.revokeObjectURL(data.img);
  }
  data.img = getPicturePathForCode();
  return data;
}

// Makes text safe to put between tags in HTML or XML
function escapeMarkup(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Attribute values also need their double quotes escaped
function escapeAttribute(text) {
  return escapeMarkup(text).replace(/"/g, "&quot;");
}

/* --- HTML --- */

const VOID_TAGS = ["br", "img"];
const INLINE_TAGS = ["a", "br", "em", "strong"];

function isInline(node) {
  return node.nodeType === Node.TEXT_NODE ||
    INLINE_TAGS.includes(node.nodeName.toLowerCase());
}

function attributesToHTML(element) {
  return Array.from(element.attributes)
    .map((attribute) => " " + attribute.name + "=\"" + escapeAttribute(attribute.value) + "\"")
    .join("");
}

// Writes an element and everything inside it on a single line
function inlineHTML(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return escapeMarkup(node.textContent);
  }
  const tag = node.nodeName.toLowerCase();
  const open = "<" + tag + attributesToHTML(node) + ">";
  if (VOID_TAGS.includes(tag)) {
    return open;
  }
  return open + Array.from(node.childNodes).map(inlineHTML).join("") + "</" + tag + ">";
}

// Writes an element as nicely indented HTML, one block element per line
function elementToHTML(element, depth) {
  const indent = "  ".repeat(depth);
  const tag = element.nodeName.toLowerCase();
  const children = Array.from(element.childNodes);

  if (VOID_TAGS.includes(tag) || children.every(isInline)) {
    return indent + inlineHTML(element).trim();
  }

  const lines = [indent + "<" + tag + attributesToHTML(element) + ">"];
  children.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      if (child.textContent.trim()) {
        lines.push("  ".repeat(depth + 1) + inlineHTML(child).trim());
      }
    } else if (isInline(child)) {
      lines.push("  ".repeat(depth + 1) + inlineHTML(child));
    } else {
      lines.push(elementToHTML(child, depth + 1));
    }
  });
  lines.push(indent + "</" + tag + ">");
  return lines.join("\n");
}

function generateHTML(data) {
  const heading = document.createElement("h2");
  heading.textContent = "Introduction";
  const elements = [heading, ...makeIntroductionElements(data)];
  return elements.map((element) => elementToHTML(element, 0)).join("\n\n");
}

/* --- JSON --- */

function generateJSON(data) {
  return JSON.stringify(data, null, 2);
}

/* --- XML --- */

// Names for one item inside each list, e.g. <courses><course>...</course></courses>
const XML_ITEM_NAMES = {
  courses: "course",
  footerLinks: "link"
};

function valueToXML(name, value, depth) {
  const indent = "  ".repeat(depth);

  if (Array.isArray(value)) {
    const itemName = XML_ITEM_NAMES[name] || "item";
    if (value.length === 0) {
      return indent + "<" + name + "></" + name + ">";
    }
    const items = value.map((item) => valueToXML(itemName, item, depth + 1));
    return indent + "<" + name + ">\n" + items.join("\n") + "\n" + indent + "</" + name + ">";
  }

  if (value !== null && typeof value === "object") {
    const fields = Object.keys(value).map((key) => valueToXML(key, value[key], depth + 1));
    return indent + "<" + name + ">\n" + fields.join("\n") + "\n" + indent + "</" + name + ">";
  }

  return indent + "<" + name + ">" + escapeMarkup(value) + "</" + name + ">";
}

function generateXML(data) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" + valueToXML("introduction", data, 0);
}

/* --- Show the code in a text area at the bottom of the page --- */

function showOutput(format, code) {
  let section = outputSections[format];

  if (!section) {
    section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = "Generated " + format;
    const textArea = document.createElement("textarea");
    textArea.readOnly = true;
    textArea.spellcheck = false;
    textArea.setAttribute("aria-label", "Generated " + format + " code");
    section.append(heading, textArea);
    outputSections[format] = section;
  }

  const textArea = section.querySelector("textarea");
  textArea.value = code;
  textArea.rows = Math.min(code.split("\n").length + 1, 30);

  // Appending again moves this section to the very bottom
  outputBox.appendChild(section);
  section.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- Event listeners ---------- */

document.getElementById("generate-html").addEventListener("click", () => {
  showOutput("HTML", generateHTML(gatherDataForCode()));
});

document.getElementById("generate-json").addEventListener("click", () => {
  showOutput("JSON", generateJSON(gatherDataForCode()));
});

document.getElementById("generate-xml").addEventListener("click", () => {
  showOutput("XML", generateXML(gatherDataForCode()));
});
 
formElement.addEventListener("submit", (event) => {
  event.preventDefault(); // prevents page refresh / default behavior
  if (!validateForm()) {
    return;
  }
  buildIntroduction(gatherData());
  formHeading.hidden = true;
  formElement.hidden = true;
  window.scrollTo(0, 0);
});
 
// The Reset button: let the browser reset the fields, then restore the courses
formElement.addEventListener("reset", () => {
  setTimeout(() => {
    coursesBox.innerHTML = defaultCoursesHTML;
  }, 0);
});
 
clearButton.addEventListener("click", clearForm);