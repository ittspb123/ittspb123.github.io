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
 
function buildIntroduction(data) {
  resultBox.innerHTML = "";
 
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
 
  resultBox.append(nameLine, figure, statement, list, quote, resetParagraph);
  updateFooterLinks(data.footerLinks);
}
 
/* ---------- Event listeners ---------- */
 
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
 