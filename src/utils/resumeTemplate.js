
const generateHTML = (user) => {

  const escapeHTML = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");

  const safe = (value) => escapeHTML(value);

  const hasItems = (items) =>
    Array.isArray(items) && items.length > 0;

  const safeUrl = (value) => {
    if (!value) return "";

    try {
      const url = new URL(value);

      return ["http:", "https:"].includes(url.protocol)
        ? escapeHTML(url.href)
        : "";
    } catch {
      return "";
    }
  };

  const formatList = (items, callback) =>
    hasItems(items) ? items.map(callback).join("") : "";

  const contactItems = [
    user.phone,
    user.email,
    user.location,
    user.website
  ].filter(Boolean);

  return `
  <!DOCTYPE html>
  <html lang="en">

  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <title>${safe(user.name)} - Resume</title>

    <style>

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        padding: 0;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10.5pt;
        line-height: 1.5;
        color: #252525;
        background: #fff;
      }

      .resume {
        max-width: 850px;
        margin: 0 auto;
        padding: 10px 5px;
      }

      /* HEADER */

      .header {
        text-align: center;
        padding-bottom: 14px;
        border-bottom: 2px solid #222;
        margin-bottom: 20px;
      }

      .header h1 {
        font-size: 26pt;
        font-weight: 700;
        letter-spacing: 0.5px;
        color: #111;
        margin: 0 0 3px;
      }

      .job-title {
        font-size: 12pt;
        font-weight: 600;
        color: #333;
        margin-bottom: 8px;
      }

      .contact {
        font-size: 9.5pt;
        color: #444;
        line-height: 1.8;
        overflow-wrap: anywhere;
      }

      .contact a,
      .project-link a {
        color: #333;
        text-decoration: none;
      }

      /* SECTIONS */

      .section {
        margin-bottom: 19px;
      }

      .section h2 {
        font-size: 12pt;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.7px;
        color: #111;
        border-bottom: 1px solid #555;
        padding-bottom: 5px;
        margin: 0 0 10px;
      }

      .section p {
        margin: 4px 0;
      }

      /* SUMMARY */

      .summary {
        text-align: justify;
        line-height: 1.6;
      }

      /* SKILLS */

      .skills {
        font-size: 10.5pt;
        line-height: 1.8;
        margin: 0;
        color: #222;
      }

      /* EXPERIENCE / PROJECTS / EDUCATION */

      .item {
        margin-bottom: 14px;
        page-break-inside: avoid;
        break-inside: avoid;
      }

      .item-title {
        font-size: 11pt;
        font-weight: 700;
        color: #111;
        margin-bottom: 2px;
      }

      .item-subtitle {
        font-size: 10pt;
        font-style: italic;
        color: #444;
        margin-bottom: 4px;
      }

      .item-description {
        font-size: 10.5pt;
        line-height: 1.55;
        text-align: justify;
      }

      .tech {
        font-size: 9.5pt;
        margin-top: 5px;
        line-height: 1.5;
      }

      .project-link {
        font-size: 9.5pt;
        margin-top: 3px;
        overflow-wrap: anywhere;
      }

      .education-marks {
        font-size: 10pt;
        margin-top: 3px;
      }

      /* PRINT */

      @page {
        size: A4;
        margin: 15mm;
      }

      @media print {

        body {
          font-size: 10.5pt;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        .resume {
          max-width: 100%;
          padding: 0;
        }

        .section h2 {
          page-break-after: avoid;
          break-after: avoid;
        }

        .header {
          page-break-after: avoid;
          break-after: avoid;
        }

        a {
          color: #222;
          text-decoration: none;
        }
      }

    </style>
  </head>

  <body>

    <main class="resume">

      <!-- PERSONAL INFORMATION -->

      <header class="header">

        <h1>${safe(user.name)}</h1>

        ${user.jobTitle ? `
          <div class="job-title">
            ${safe(user.jobTitle)}
          </div>
        ` : ""}

        <div class="contact">
          ${contactItems.map((value) => {
    if (value === user.email) {
      return `<a href="mailto:${safe(value)}">${safe(value)}</a>`;
    }

    if (value === user.phone) {
      return `<a href="tel:${safe(value)}">${safe(value)}</a>`;
    }

    if (value === user.website && safeUrl(value)) {
      return `<a href="${safeUrl(value)}">${safe(value)}</a>`;
    }

    return safe(value);
  }).join(" | ")}
        </div>

      </header>


      <!-- PROFESSIONAL SUMMARY -->

      ${user.bio ? `
        <section class="section">

          <h2>Professional Summary</h2>

          <p class="summary">
            ${safe(user.bio)}
          </p>

        </section>
      ` : ""}


      <!-- TECHNICAL SKILLS -->

      ${hasItems(user.skills) ? `
        <section class="section">

          <h2>Technical Skills</h2>

          <p class="skills">
            ${user.skills.map(skill => safe(skill)).join(", ")}
          </p>

        </section>
      ` : ""}


      <!-- WORK EXPERIENCE -->

      ${hasItems(user.experience) ? `
        <section class="section">

          <h2>Professional Experience</h2>

          ${formatList(user.experience, exp => `
            <div class="item">

              <div class="item-title">
                ${safe(exp.title)}
              </div>

              <div class="item-subtitle">
                ${safe(exp.company)}
                ${exp.startDate || exp.endDate ? `
                  | ${safe(exp.startDate)}
                  - ${safe(exp.endDate || "Present")}
                ` : ""}
              </div>

              ${exp.description ? `
                <p class="item-description">
                  ${safe(exp.description)}
                </p>
              ` : ""}

            </div>
          `)}

        </section>
      ` : ""}


      <!-- PROJECTS -->

      ${hasItems(user.projects) ? `
        <section class="section">

          <h2>Projects</h2>

          ${formatList(user.projects, proj => `
            <div class="item">

              <div class="item-title">
                ${safe(proj.title)}
              </div>

              ${proj.description ? `
                <p class="item-description">
                  ${safe(proj.description)}
                </p>
              ` : ""}

              ${hasItems(proj.techStack) ? `
                <div class="tech">
                  <strong>Technologies:</strong>
                  ${proj.techStack.map(tech => safe(tech)).join(", ")}
                </div>
              ` : ""}

              ${safeUrl(proj.link) ? `
                <div class="project-link">
                  <strong>Project Link:</strong>
                  <a href="${safeUrl(proj.link)}">
                    ${safe(proj.link)}
                  </a>
                </div>
              ` : ""}

            </div>
          `)}

        </section>
      ` : ""}


      <!-- EDUCATION -->

      ${hasItems(user.education) ? `
        <section class="section">

          <h2>Education</h2>

          ${formatList(user.education, edu => `
            <div class="item">

              <div class="item-title">
                ${safe(edu.degree)}
              </div>

              <div class="item-subtitle">
                ${safe(edu.institution)}
                ${edu.startYear || edu.endYear ? `
                  | ${safe(edu.startYear)}
                  - ${safe(edu.endYear)}
                ` : ""}
              </div>

              ${edu.marks ? `
                <div class="education-marks">
                  <strong>Marks:</strong>
                  ${safe(edu.marks)}
                </div>
              ` : ""}

            </div>
          `)}

        </section>
      ` : ""}


      <!-- ACHIEVEMENTS -->

      ${hasItems(user.achievements) ? `
        <section class="section">

          <h2>Achievements</h2>

          ${formatList(user.achievements, achievement => `
            <div class="item">
              <p>
                ${safe(
    typeof achievement === "string"
      ? achievement
      : achievement.title
  )}
              </p>
            </div>
          `)}

        </section>
      ` : ""}


      <!-- CERTIFICATIONS -->

      ${hasItems(user.certifications) ? `
  <section class="section">

    <h2>Certifications</h2>

    ${formatList(user.certifications, cert => `
      <div class="item">

        <div class="item-title">
          ${safe(cert.title)}
        </div>

        <div class="item-subtitle">
          ${safe(cert.issuer)}
          ${cert.year ? ` | ${safe(cert.year)}` : ""}
        </div>

      </div>
    `)}

  </section>
` : ""}

    </main>

  </body>
  </html>
  `;
};

module.exports = generateHTML;
