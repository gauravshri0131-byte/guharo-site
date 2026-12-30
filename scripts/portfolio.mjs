import { escapeHtml } from "./markup.mjs";

const projectUrl = (project) => `/apps/${encodeURIComponent(project.slug)}/`;
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function renderArtwork(project, { featured = false, describeScreenshots = false } = {}) {
  const calcKeys = ["AC", "+/−", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "="];
  const illustrations = {
    "numera-3d": `<div class="calc-object">
      <div class="calc-display"><span>2 + 3 × 4</span><strong>14</strong></div>
      <div class="calc-keys">${calcKeys.map((key) => `<span>${key}</span>`).join("")}</div>
    </div>`,
    pingu: `<div class="pingu-halo"></div><div class="pingu-orbit"></div><div class="pingu-ground"></div>
      <img class="pingu-object" src="/assets/pingu-mascot.png" alt="" width="192" height="192" loading="lazy">
      <div class="pingu-check"><span>✓</span> Daily check-in</div>`,
    "3d-forge": `<div class="forge-floor"></div><div class="forge-object"><span></span><span></span><span></span></div>
      <div class="forge-timeline"><span></span><span></span><span></span><span></span><span></span></div>`,
    weather3d: `<div class="weather-halo"></div><div class="weather-sun"></div><div class="weather-cloud"><i></i><i></i><i></i><i></i></div>
      <div class="weather-reading"><strong>18°</strong><span>Partly cloudy</span></div>`,
    subtrack: `<div class="subtrack-glow"></div><div class="subtrack-orbit"></div>
      <img class="subtrack-object" src="/assets/subtrack-icon.png" alt="" width="128" height="128" loading="lazy">
      <div class="subtrack-pill"><span>48h</span> Renewal Guard</div>`,
  };

  const screenshots = project.screenshots || [];
  const artwork = screenshots.length
    ? `<div class="project-screenshots">${screenshots.map(({ src, alt }) => `<img src="${escapeHtml(src)}" width="720" height="1600" alt="${describeScreenshots ? escapeHtml(alt) : ""}"${describeScreenshots ? "" : ' loading="lazy"'}>`).join("")}</div>`
    : illustrations[project.slug] || (project.icon
      ? `<img class="project-art-icon" src="${escapeHtml(project.icon)}" width="144" height="144" alt="" loading="lazy">`
      : `<span class="project-art-monogram">${escapeHtml(project.name.slice(0, 2).toUpperCase())}</span>`);

  return `<div class="project-art project-art--${escapeHtml(project.slug)}${featured ? " project-art--featured" : ""}"${describeScreenshots && screenshots.length ? "" : ' aria-hidden="true"'}>
    ${artwork}
    ${featured ? `<span class="art-caption">${escapeHtml(project.name)} <span> / </span> ${escapeHtml(project.platform)}</span>` : ""}
  </div>`;
}

function renderProjectIndex(projects, headingTag) {
  return `<div class="project-grid">
    ${projects.map((project) => `<article class="project-card">
      <a class="project-card-link" href="${projectUrl(project)}">
        ${renderArtwork(project)}
        <div class="project-card-content">
          <div class="project-card-meta"><span>${escapeHtml(project.category)}</span><span>${escapeHtml(project.platform)}</span></div>
          <${headingTag}>${escapeHtml(project.name)}</${headingTag}>
          <p>${escapeHtml(project.tagline)}</p>
          <span class="project-card-action">View project</span>
        </div>
      </a>
    </article>`).join("\n")}
  </div>`;
}

export function renderPortfolioHome(projects) {
  const featured = projects[0];

  return `<div class="portfolio">
    <section class="portfolio-hero portfolio-shell">
      <div class="hero-copy">
        <p class="portfolio-label">Android &amp; web</p>
        <h1 id="main-heading" tabindex="-1">Independent<br>app studio<span>.</span></h1>
        <p class="portfolio-lead">Guharo builds 3D tools, everyday utilities, and a little penguin to look after.</p>
        <a class="project-button" href="#work">Explore the apps</a>
      </div>
      <a class="featured-link" href="${projectUrl(featured)}" aria-label="Explore ${escapeHtml(featured.name)}">
        ${renderArtwork(featured, { featured: true })}
      </a>
    </section>

    <section class="portfolio-section portfolio-shell" id="work" aria-labelledby="work-heading">
      <div class="portfolio-section-head">
        <h2 id="work-heading">The apps<span>.</span></h2>
        <p>Calculators, a self-care pet, a subscription tracker, and two ways to explore 3D on Android.</p>
      </div>
      ${renderProjectIndex(projects, "h3")}
    </section>

    <section class="studio-section" id="studio">
      <div class="portfolio-shell studio-inner">
        <h2>About Guharo<span>.</span></h2>
        <div class="studio-copy">
          <p>Guharo is an independent app studio exploring useful, tactile software.</p>
          <p>That can mean drawing calculator digits as lit geometry or giving a weather forecast a sky that changes as you scroll through the day.</p>
          <div class="studio-contact" id="contact">
            <h3>Get in touch</h3>
            <p>For app support, feedback or questions about a project.</p>
            <a href="/support/">Contact and app support</a>
          </div>
        </div>
      </div>
    </section>
  </div>`;
}

export function renderPortfolioCatalog(projects) {
  return `<div class="portfolio portfolio-catalog">
    <section class="portfolio-shell portfolio-section" aria-labelledby="main-heading">
      <div class="portfolio-section-head">
        <h1 id="main-heading" tabindex="-1">Apps<span>.</span></h1>
        <p>Explore Guharo’s projects, from Android experiments to apps with public source.</p>
      </div>
      ${renderProjectIndex(projects, "h2")}
    </section>
  </div>`;
}

export function renderProject(project) {
  const primaryAction = project.repository
    ? `<a class="project-button" href="${escapeHtml(project.repository)}">View on GitHub</a>`
    : project.playStoreUrl
      ? `<a class="project-button" href="${escapeHtml(project.playStoreUrl)}">Get on Google Play</a>`
      : "";
  const features = project.features?.length
    ? `<div class="project-features">${project.features.map(({ title, text }) => `<div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div>`).join("\n")}</div>`
    : project.highlights?.length
      ? `<ul class="project-highlights">${project.highlights.map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join("\n")}</ul>`
      : "";
  const facts = [
    ["Platform", escapeHtml(project.platform)],
    ["Built with", project.stack && escapeHtml(project.stack)],
    ["Availability", escapeHtml(project.status)],
    ["Build version", project.version && escapeHtml(project.version)],
    ["Requirements", project.requirements && escapeHtml(project.requirements)],
    ["Android package", project.packageId && `<code>${escapeHtml(project.packageId)}</code>`],
    ["Last updated", project.updated && `<time datetime="${escapeHtml(project.updated)}">${dateFormat.format(new Date(project.updated))}</time>`],
  ];

  return `<div class="portfolio project-page">
    <section class="portfolio-shell project-intro" aria-labelledby="main-heading">
      <div class="project-intro-copy">
        <a class="project-back" href="/apps/">All apps</a>
        <div class="project-title">
          ${project.icon ? `<img src="${escapeHtml(project.icon)}" alt="" width="64" height="64">` : ""}
          <div><p class="portfolio-label">${escapeHtml(project.category)}</p><h1 id="main-heading" tabindex="-1">${escapeHtml(project.name)}</h1></div>
        </div>
        <p class="portfolio-lead">${escapeHtml(project.description || project.tagline)}</p>
        ${primaryAction}
        ${project.privacyUrl ? `<a class="project-policy-link" href="${project.privacyUrl}">${escapeHtml(project.name)} privacy policy</a>` : ""}
      </div>
      ${renderArtwork(project, { describeScreenshots: true })}
    </section>

    <section class="portfolio-shell project-specs">
      <div>
        ${features ? `<h2>Features<span>.</span></h2>${features}` : ""}
        ${project.privacyUrl && project.dataSafety?.dataCollectedSummary ? `<section class="project-data-summary">
          <h2>Privacy and data</h2>
          <p>${escapeHtml(project.dataSafety.dataCollectedSummary)}</p>
          <a href="${project.privacyUrl}">Permissions, third-party services and data deletion</a>
        </section>` : ""}
      </div>
      <aside class="project-facts">
        <h2>Project details</h2>
        <dl>${facts.filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("\n")}</dl>
        ${project.availability ? `<p>${escapeHtml(project.availability)}</p>` : ""}
        <a href="/support/">Get app support</a>
      </aside>
    </section>
  </div>`;
}

export function renderSupport(site, apps) {
  const mailto = `mailto:${escapeHtml(site.contactEmail)}`;
  return `<div class="portfolio">
    <section class="portfolio-shell support-page" aria-labelledby="main-heading">
      <div class="support-intro">
        <h1 id="main-heading" tabindex="-1">Support<span>.</span></h1>
        <p class="portfolio-lead">Get help with a Guharo app, report a bug, or share feedback.</p>
        <a class="project-button" href="${mailto}">Email ${escapeHtml(site.contactEmail)}</a>
      </div>
      <div class="support-options">
        <section>
          <h2>Report a problem</h2>
          <p>Include the app name and version, your device and operating system, and what you were doing when the problem occurred.</p>
          <a href="/apps/">Browse app details</a>
        </section>
        <section>
          <h2>Privacy and data requests</h2>
          <ul>
            <li><a href="/privacy/">Guharo privacy policy</a></li>
            ${apps.filter((app) => app.privacyUrl).map((app) => `<li><a href="${escapeHtml(app.privacyUrl)}">${escapeHtml(app.name)} privacy policy</a></li>`).join("\n")}
            <li><a href="/data-deletion/">Data deletion instructions</a></li>
          </ul>
        </section>
      </div>
    </section>
  </div>`;
}
