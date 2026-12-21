function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function launchDateLabel(value) {
  if (!value) return "launch date to be added";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "launch date needs checking";
  return `Launched ${date.toLocaleDateString("en", {
    day: "numeric", month: "short", year: "numeric"
  })}`;
}

function elapsedLabel(value) {
  if (!value) return "time since launch will appear once the launch date is added";
  const start = new Date(`${value}T00:00:00`);
  const now = new Date();
  if (Number.isNaN(start.getTime())) return "launch date needs checking";
  if (start > now) return "launch date is in the future";

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (!years && !months) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  return `${parts.join(", ")} since launch`;
}


function renderEntry(project, index) {
  const preview = project.preview
    ? `<a class="project-preview" href="${escapeHTML(project.url)}" target="_blank" rel="noopener noreferrer">
         <img src="${escapeHTML(project.preview)}" alt="${escapeHTML(project.name)} preview" loading="lazy">
       </a>`
    : "";

  const github = project.github
    ? `<a href="${escapeHTML(project.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
    : "";

  const diagram = project.diagram
    ? `<a href="${escapeHTML(project.diagram)}" target="_blank" rel="noopener noreferrer">Explore architecture ↗</a>`
    : "";

  return `
    <article class="project-entry">
      <span class="timeline-dot" aria-hidden="true"></span>
      <div class="project-content">
        <p class="project-meta">
          ${launchDateLabel(project.launchDate)} · ${String(index + 1).padStart(2, "0")}
        </p>

        <div class="project-title-line">
          <h3>${escapeHTML(project.name)}</h3>
          <span class="project-type">${escapeHTML(project.type)}</span>
        </div>

        <p class="project-description">
          ${escapeHTML(project.description)}
        </p>

        <div class="project-actions">
          <a href="${escapeHTML(project.url)}" target="_blank" rel="noopener noreferrer">
            Visit website ↗
          </a>
          ${github}
          ${diagram}
        </div>

        ${preview}

        <p class="project-duration">
          ${elapsedLabel(project.launchDate)}
        </p>
      </div>
    </article>
  `;
}


const orderedProjects = [...projects].sort((a, b) => {
  if (a.launchDate && b.launchDate) return new Date(b.launchDate) - new Date(a.launchDate);
  if (a.launchDate) return -1;
  if (b.launchDate) return 1;
  return 0;
});

document.getElementById("project-count").textContent =
  `${String(orderedProjects.length).padStart(2, "0")} projects`;

document.getElementById("timeline-list").innerHTML =
  orderedProjects.map(renderEntry).join("");
