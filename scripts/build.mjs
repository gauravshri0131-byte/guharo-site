import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml } from "./markup.mjs";
import { renderPortfolioCatalog, renderPortfolioHome, renderProject, renderSupport } from "./portfolio.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, "..");
const srcDir = join(rootDir, "src");
const staticDir = join(srcDir, "static");
const distDir = join(rootDir, "dist");

const site = JSON.parse(readFileSync(join(srcDir, "data", "site.json"), "utf8"));
const apps = JSON.parse(readFileSync(join(srcDir, "data", "apps.json"), "utf8"));
const projects = JSON.parse(readFileSync(join(srcDir, "data", "projects.json"), "utf8"));
const appPrivacyPolicies = JSON.parse(readFileSync(join(srcDir, "data", "app-privacy-policies.json"), "utf8"));
const catalog = [
  ...projects.map((project) => ({
    ...project,
    privacyUrl: appPrivacyPolicies[project.slug]
      ? `/apps/${encodeURIComponent(project.slug)}/privacy-policy/`
      : null,
  })),
  ...apps.map((app) => ({
    ...app,
    category: app.category || "App",
    platform: "Android",
    status: app.status || (app.playStoreUrl ? "Available on Google Play" : "In development"),
    requirements: app.minAndroid,
    privacyUrl: `/apps/${encodeURIComponent(app.slug)}/privacy-policy/`,
  })),
];

function logoMarkSvg() {
  return `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <rect x="2" y="2" width="28" height="28" rx="8" stroke="currentColor" stroke-width="2.25"/>
  <path d="M21 12.5A5.5 5.5 0 1 0 21.5 17H16.5" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="21.5" cy="11.5" r="1.5" fill="currentColor"/>
</svg>`;
}

function menuIconSvg() {
  return `<svg class="menu-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
  <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
</svg>`;
}

function shieldIconSvg() {
  return `<svg class="eyebrow-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
  <path d="M8 1.5L13.5 3.6V7.7C13.5 11.1 11.1 13.8 8 14.7C4.9 13.8 2.5 11.1 2.5 7.7V3.6L8 1.5Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M5.7 8.1L7.3 9.7L10.5 6.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

function renderLayout({ title, description, canonicalPath, activeNav, content, portfolio = false }) {
  const navItems = [
    { href: "/apps/", label: "Apps", key: "apps" },
    { href: "/#studio", label: "Studio", key: "studio" },
    { href: "/support/", label: "Support", key: "support" },
  ];

  const footerItems = [
    { href: "/apps/", label: "Apps", key: "apps" },
    { href: "/support/", label: "Support", key: "support" },
    { href: "/privacy/", label: "Privacy Policy", key: "privacy" },
    { href: "/data-deletion/", label: "Data Deletion", key: "data-deletion" },
    { href: "/terms/", label: "Terms of Use", key: "terms" },
  ];

  const canonicalUrl = `${site.baseUrl}${canonicalPath}`;
  const coFounders = Array.isArray(site.coFounders)
    ? site.coFounders.filter((name) => typeof name === "string" && name.trim().length > 0)
    : [];
  const coFoundersLabel = coFounders.length
    ? new Intl.ListFormat("en", { style: "long", type: "conjunction" }).format(coFounders)
    : "";
  const coFoundersMarkup = coFoundersLabel
    ? `\n        <p class="footer-founders">Co-founders: ${escapeHtml(coFoundersLabel)}</p>`
    : "";

  const navMarkup = navItems
    .map((item) => {
      const current = activeNav === item.key ? ' aria-current="page"' : "";
      return `<li><a href="${escapeHtml(item.href)}"${current}>${escapeHtml(item.label)}</a></li>`;
    })
    .join("\n          ");

  const footerMarkup = footerItems
    .map((item) => {
      const current = activeNav === item.key ? ' aria-current="page"' : "";
      return `<li><a href="${escapeHtml(item.href)}"${current}>${escapeHtml(item.label)}</a></li>`;
    })
    .join("\n          ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/portfolio.css">
  <script type="module" src="/app.js"></script>
</head>
<body${portfolio ? ' class="portfolio-body"' : ""}>
  <header class="site-header">
    <a href="#main-heading" class="skip-link visually-hidden">Skip to content</a>
    <div class="header-inner">
      <a class="site-logo" href="/">
        ${logoMarkSvg()}
        <span>${escapeHtml(site.brandName)}</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        <button
          class="menu-button"
          type="button"
          popovertarget="site-menu"
          popovertargetaction="toggle"
          aria-controls="site-menu"
          aria-expanded="false"
        >
          ${menuIconSvg()}
          <span>Menu</span>
        </button>
        <ul id="site-menu" class="site-menu" popover="auto">
          ${navMarkup}
        </ul>
      </nav>
    </div>
  </header>

  <main id="main-content">
    ${content}
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-studio">
        <a class="site-logo" href="/">${logoMarkSvg()}<span>${escapeHtml(site.brandName)}</span></a>
        <p>&copy; ${escapeHtml(site.year)} ${escapeHtml(site.brandName)} &middot; <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a></p>${coFoundersMarkup}
      </div>
      <nav class="footer-nav" aria-label="Legal and support">
        <ul>
          ${footerMarkup}
        </ul>
      </nav>
    </div>
  </footer>
  <span id="copy-live-status" class="visually-hidden" aria-live="polite"></span>
</body>
</html>
`;
}

function renderHomePage() {
  return renderLayout({
    title: site.brandName + " — " + site.tagline,
    description: site.description,
    canonicalPath: "/",
    activeNav: "home",
    portfolio: true,
    content: renderPortfolioHome(catalog),
  });
}

function renderAppsPage() {
  return renderLayout({
    title: "Apps | " + site.brandName,
    description: site.description,
    canonicalPath: "/apps/",
    activeNav: "apps",
    portfolio: true,
    content: renderPortfolioCatalog(catalog),
  });
}

function renderSupportPage() {
  return renderLayout({
    title: `Support | ${site.brandName}`,
    description: "Contact Guharo for app support, feedback, privacy questions, and data deletion requests.",
    canonicalPath: "/support/",
    activeNav: "support",
    portfolio: true,
    content: renderSupport(site, catalog),
  });
}

function renderPrivacyPage() {
  const policyUrl = `${site.baseUrl}/privacy/`;
  const content = `
    <section class="doc-header">
      <div class="container">
        <span class="eyebrow">${shieldIconSvg()}<span>Google Play User Data Compliance</span></span>
        <h1 id="main-heading" tabindex="-1">Privacy Policy</h1>
        <p class="hero-lead">
          This Privacy Policy explains how ${escapeHtml(site.brandName)} handles information across
          <code>${escapeHtml(site.domain)}</code> and Android applications published by ${escapeHtml(site.brandName)} on Google Play.
        </p>
        <div class="doc-meta">
          <span><strong>Developer:</strong> ${escapeHtml(site.brandName)}</span>
          <span><strong>Effective Date:</strong> <time datetime="${escapeHtml(site.effectiveDateISO)}">${escapeHtml(site.effectiveDate)}</time></span>
          <span><strong>Contact:</strong> <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a></span>
        </div>
        <div class="copy-row mt-md">
          <code>${escapeHtml(policyUrl)}</code>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(policyUrl)}">
            <span data-copy-label>Copy policy URL</span>
          </button>
        </div>
      </div>
    </section>

    <div class="container policy-shell">
      <aside class="toc-card" aria-label="Policy sections">
        <p class="toc-title">On this page</p>
        <ol class="toc-list">
          <li><a href="#scope">1. Overview &amp; Scope</a></li>
          <li><a href="#collection">2. Information We Collect</a></li>
          <li><a href="#usage">3. How Information Is Used</a></li>
          <li><a href="#permissions">4. App Permissions</a></li>
          <li><a href="#third-parties">5. Third-Party Services</a></li>
          <li><a href="#retention">6. Retention &amp; Deletion</a></li>
          <li><a href="#children">7. Children&rsquo;s Privacy</a></li>
          <li><a href="#security">8. Data Security</a></li>
          <li><a href="#app-policies">9. App Policies</a></li>
          <li><a href="#changes">10. Policy Changes &amp; Contact</a></li>
          <li><a href="#privacy-faq-heading">Quick Summary FAQ</a></li>
        </ol>
      </aside>

      <article class="prose">
        <div class="prose-callout">
          <h2>Summary at a glance</h2>
          <p>
            ${escapeHtml(site.brandName)} builds minimal Android apps designed to respect your privacy.
            We do not sell your personal information, we do not run intrusive cross-app tracking on this website,
            and any app-specific permissions or SDKs are explicitly disclosed on that application&rsquo;s dedicated page.
          </p>
        </div>

        <section id="scope">
          <h2>1. Overview &amp; Scope</h2>
          <p>
            This policy applies to the developer website at <code>${escapeHtml(site.baseUrl)}</code> and to mobile
            applications published by <strong>${escapeHtml(site.brandName)}</strong> on the Google Play Store, unless an
            individual application provides its own dedicated privacy policy linked from its Play Store listing and app page.
          </p>
        </section>

        <section id="collection">
          <h2>2. Information We Collect</h2>
          <p>We minimize data collection across every application:</p>
          <ul>
            <li><strong>On-device preferences and app data:</strong> App settings and user-created items are stored locally on your Android device unless an app explicitly states that cloud sync or account sign-in is enabled.</li>
            <li><strong>Support communications:</strong> If you email <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a>, we receive your email address, message contents, and any diagnostic details you choose to include so we can respond.</li>
            <li><strong>Website access logs:</strong> This static website does not set advertising cookies or run third-party analytics scripts. Standard infrastructure security logs (such as IP-based abuse protection handled by our hosting provider, Cloudflare) may temporarily process connection metadata to keep the site reliable and secure.</li>
            <li><strong>App-specific telemetry or SDKs:</strong> Unless disclosed on a specific app&rsquo;s privacy page, ${escapeHtml(site.brandName)} apps do not collect personal identifiers, precise location, contacts, or advertising IDs.</li>
          </ul>
        </section>

        <section id="usage">
          <h2>3. How Information Is Used</h2>
          <p>Any limited information processed is used strictly to:</p>
          <ul>
            <li>Provide, maintain, and troubleshoot core application functionality;</li>
            <li>Respond to user support, bug reports, and data deletion requests;</li>
            <li>Protect our website and applications against abuse, fraud, and security threats; and</li>
            <li>Comply with applicable laws and Google Play Developer Program Policies.</li>
          </ul>
          <p>We never sell, rent, or trade user data to data brokers or third-party marketers.</p>
        </section>

        <section id="permissions">
          <h2>4. Device Permissions</h2>
          <p>
            Android permissions (such as notifications, storage/media picker access, camera, or network connectivity) are
            requested only when needed for a visible feature inside an app. You may deny or revoke optional permissions at
            any time through your Android system settings.
          </p>
        </section>

        <section id="third-parties">
          <h2>5. Third-Party Services</h2>
          <p>
            Applications distributed via Google Play rely on Google Play Services for app delivery, updates, licensing, and
            optional Play-managed diagnostics where enabled by your device settings. For details on how Google handles data,
            review the <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Google Privacy Policy</a>.
          </p>
          <p>
            If a specific ${escapeHtml(site.brandName)} app integrates any additional third-party SDK (such as crash reporting,
            cloud sync, or advertising), that SDK and its data practices are itemized clearly on that app&rsquo;s dedicated
            privacy page under <code>/apps/&lt;app-name&gt;/privacy/</code> and in the Google Play Data Safety section.
          </p>
        </section>

        <section id="retention">
          <h2>6. Data Retention &amp; Deletion</h2>
          <p>
            Data stored locally on your device remains under your control and is removed when you clear app storage or
            uninstall the application. Support emails sent to <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a>
            are retained only as long as needed to resolve your request and maintain basic support records.
          </p>
          <p>
            To request deletion of any correspondence or server-side data associated with an app, follow our
            <a href="/data-deletion/">Data Deletion instructions</a>.
          </p>
        </section>

        <section id="children">
          <h2>7. Children&rsquo;s Privacy</h2>
          <p>
            Unless an application is explicitly labeled as designed for families or children in Google Play, our apps and
            website are intended for a general audience and are not directed to children under 13 (or the applicable age of
            digital consent in your jurisdiction). We do not knowingly collect personal information from children. If you
            believe a child has provided personal data via support email or an app, contact us so we can delete it promptly.
          </p>
        </section>

        <section id="security">
          <h2>8. Security</h2>
          <p>
            All web traffic to <code>${escapeHtml(site.domain)}</code> is encrypted in transit using HTTPS/TLS. Where apps
            communicate over the network, encrypted HTTPS connections are required. No method of electronic storage or
            transmission is 100% immune from risk, so we minimize the data we hold in the first place.
          </p>
        </section>

        <section id="app-policies">
          <h2>9. Application Privacy Policies</h2>
          <p>Individual disclosures and package-specific policies for ${escapeHtml(site.brandName)} applications:</p>
          <ul>
            ${catalog
              .filter((entry) => entry.privacyUrl)
              .map((entry) => `<li><a href="${escapeHtml(entry.privacyUrl)}">${escapeHtml(entry.name)} Privacy Policy</a></li>`)
              .join("\n            ")}
          </ul>
        </section>

        <section id="changes">
          <h2>10. Changes &amp; Contact</h2>
          <p>
            We may update this Privacy Policy as we launch new applications or as legal and Google Play requirements evolve.
            Updates will be published on this page with an updated effective date.
          </p>
          <p>
            Questions, privacy requests, or compliance inquiries may be sent to:<br>
            <strong>${escapeHtml(site.brandName)}</strong> &mdash; <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a>
          </p>
        </section>

        <section class="accordion" aria-labelledby="privacy-faq-heading">
          <h2 id="privacy-faq-heading">Quick Summary FAQ</h2>
          <details>
            <summary>Does ${escapeHtml(site.domain)} use tracking cookies or third-party analytics?</summary>
            <div class="accordion-body">
              <p>No. This site sets no advertising or analytics tracking cookies and loads zero third-party scripts or external font trackers.</p>
            </div>
          </details>
          <details>
            <summary>How do per-app privacy policies work for Google Play?</summary>
            <div class="accordion-body">
              <p>Each app listed in our catalog receives its own clean page and tailored privacy policy URL (such as <code>${escapeHtml(site.baseUrl)}/apps/&lt;app&gt;/privacy/</code>), while general apps may link directly to <code>${escapeHtml(site.baseUrl)}/privacy/</code>.</p>
            </div>
          </details>
          <details>
            <summary>How can I request removal of data or support emails?</summary>
            <div class="accordion-body">
              <p>Send an email to <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a> with the subject &ldquo;Data Deletion Request&rdquo;, or review the step-by-step guide on our <a href="/data-deletion/">Data Deletion page</a>.</p>
            </div>
          </details>
        </section>
      </article>
    </div>
  `;

  return renderLayout({
    title: `Privacy Policy | ${site.brandName}`,
    description: `Privacy Policy for ${site.brandName} (${site.domain}) and Android apps published on Google Play.`,
    canonicalPath: "/privacy/",
    activeNav: "privacy",
    content,
  });
}

function renderDataDeletionPage() {
  const deletionUrl = `${site.baseUrl}/data-deletion/`;
  const content = `
    <section class="doc-header">
      <div class="container">
        <span class="eyebrow">${shieldIconSvg()}<span>Google Play Data Safety</span></span>
        <h1 id="main-heading" tabindex="-1">Data Deletion Policy</h1>
        <p class="hero-lead">
          Clear instructions for removing local app data or requesting deletion of any personal information shared with ${escapeHtml(site.brandName)}.
        </p>
        <div class="copy-row mt-md">
          <code>${escapeHtml(deletionUrl)}</code>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(deletionUrl)}">
            <span data-copy-label>Copy deletion URL</span>
          </button>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container prose">
        <section>
          <h2>1. Local On-Device App Data</h2>
          <p>
            Most ${escapeHtml(site.brandName)} Android applications store settings and user data locally on your device without creating a cloud account.
            You can delete all local data immediately by either:
          </p>
          <ul>
            <li>Opening Android <strong>Settings &rarr; Apps &rarr; [App Name] &rarr; Storage &rarr; Clear storage / Clear data</strong>; or</li>
            <li>Uninstalling the application from your Android device.</li>
          </ul>
        </section>

        <section>
          <h2>2. Server-Side Data &amp; Support Correspondence</h2>
          <p>
            If an application includes optional cloud sync or an account, or if you have emailed support, you can request full erasure of your associated data at any time:
          </p>
          <ol>
            <li>Email <a href="mailto:${escapeHtml(site.contactEmail)}?subject=Data%20Deletion%20Request">${escapeHtml(site.contactEmail)}</a> with the subject line <code>Data Deletion Request</code>.</li>
            <li>Include the <strong>app name</strong> and the email address or identifier used in that app or prior correspondence.</li>
            <li>We verify ownership of the request and permanently delete associated server-side records (except information legally required to be retained) within <strong>30 days</strong>, sending you confirmation once complete.</li>
          </ol>
        </section>

        <section>
          <h2>3. What Is Deleted vs. Retained</h2>
          <div class="table-wrap">
            <table>
              <caption>Data deletion scope summary</caption>
              <thead>
                <tr>
                  <th scope="col">Category</th>
                  <th scope="col">Action on Request</th>
                  <th scope="col">Timeline</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Support emails &amp; attachments</th>
                  <td>Permanently deleted from developer mailbox</td>
                  <td>Within 30 days</td>
                </tr>
                <tr>
                  <th scope="row">Optional app account / cloud records (if applicable)</th>
                  <td>Account and user-created cloud data permanently erased</td>
                  <td>Within 30 days</td>
                </tr>
                <tr>
                  <th scope="row">Local device app storage</th>
                  <td>Cleared immediately when you clear storage or uninstall</td>
                  <td>Immediate</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  `;

  return renderLayout({
    title: `Data Deletion | ${site.brandName}`,
    description: `How to delete local app data or request account and personal data deletion for ${site.brandName} Google Play apps.`,
    canonicalPath: "/data-deletion/",
    activeNav: "data-deletion",
    content,
  });
}

function renderTermsPage() {
  const content = `
    <section class="doc-header">
      <div class="container">
        <span class="eyebrow">${shieldIconSvg()}<span>Legal Terms</span></span>
        <h1 id="main-heading" tabindex="-1">Terms of Use</h1>
        <p class="hero-lead">
          Terms governing the use of <code>${escapeHtml(site.domain)}</code> and Android applications published by ${escapeHtml(site.brandName)}.
        </p>
        <div class="doc-meta">
          <span><strong>Effective Date:</strong> <time datetime="${escapeHtml(site.effectiveDateISO)}">${escapeHtml(site.effectiveDate)}</time></span>
          <span><strong>Contact:</strong> <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a></span>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container prose">
        <section>
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing <code>${escapeHtml(site.domain)}</code> or downloading and using Android applications published by
            ${escapeHtml(site.brandName)} on Google Play, you agree to these Terms of Use and our <a href="/privacy/">Privacy Policy</a>.
          </p>
        </section>
        <section>
          <h2>2. License &amp; Acceptable Use</h2>
          <p>
            ${escapeHtml(site.brandName)} grants you a limited, non-exclusive, non-transferable, revocable license to use our
            applications for personal or authorized internal use in accordance with Google Play&rsquo;s Terms of Service. You agree not
            to reverse-engineer, redistribute, or misuse our apps in ways that violate applicable law or platform rules.
          </p>
        </section>
        <section>
          <h2>3. Intellectual Property</h2>
          <p>
            All software, user interface designs, branding, and documentation published on <code>${escapeHtml(site.domain)}</code> remain
            the property of ${escapeHtml(site.brandName)} or respective licensors.
          </p>
        </section>
        <section>
          <h2>4. Disclaimers &amp; Limitation of Liability</h2>
          <p>
            Applications and website materials are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any
            kind to the fullest extent permitted by applicable law. Nothing in these terms limits any non-waivable statutory consumer rights.
          </p>
        </section>
        <section>
          <h2>5. Contact</h2>
          <p>
            For questions regarding these Terms, contact <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a>.
          </p>
        </section>
      </div>
    </section>
  `;

  return renderLayout({
    title: `Terms of Use | ${site.brandName}`,
    description: `Terms of Use for ${site.brandName} (${site.domain}) and Google Play Android applications.`,
    canonicalPath: "/terms/",
    activeNav: "terms",
    content,
  });
}

function renderNotFoundPage() {
  const content = `
    <section class="hero">
      <div class="container">
        <span class="eyebrow"><span>HTTP 404</span></span>
        <h1 id="main-heading" tabindex="-1">Page not found</h1>
        <p class="hero-lead">
          The requested page does not exist on <code>${escapeHtml(site.domain)}</code>.
          You can return to the studio home, browse apps, or view our privacy policy.
        </p>
        <div class="action-row">
          <a class="btn btn-primary" href="/">Return Home</a>
          <a class="btn" href="/apps/">Browse Apps</a>
          <a class="btn" href="/privacy/">Privacy Policy</a>
        </div>
      </div>
    </section>
  `;

  return renderLayout({
    title: `Page Not Found | ${site.brandName}`,
    description: `The requested page was not found on ${site.domain}.`,
    canonicalPath: "/404.html",
    activeNav: "",
    content,
  });
}

function renderAppPrivacyPage(app, canonicalOverride = null, titleSuffix = "") {
  const slug = encodeURIComponent(app.slug);
  const canonicalPath = canonicalOverride || `/apps/${slug}/privacy-policy/`;
  const policyUrl = `${site.baseUrl}${canonicalPath}`;
  const permissions = (app.dataSafety?.permissions || ["No special permissions required"])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("\n            ");
  const thirdParty = (app.dataSafety?.thirdPartyServices || ["Google Play Services"])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("\n            ");

  const content = `
    <section class="doc-header">
      <div class="container">
        <span class="eyebrow">${shieldIconSvg()}<span>App Privacy Policy</span></span>
        <h1 id="main-heading" tabindex="-1">${escapeHtml(app.name)} &mdash; Privacy Policy</h1>
        <p class="hero-lead">
          Dedicated privacy disclosure for <strong>${escapeHtml(app.name)}</strong>
          ${app.packageId ? `(<code>${escapeHtml(app.packageId)}</code>)` : ""}, published by ${escapeHtml(site.brandName)}.
        </p>
        <div class="doc-meta">
          <span><strong>Updated:</strong> ${escapeHtml(app.updatedDate || site.effectiveDate)}</span>
          <span><strong>Contact:</strong> <a href="mailto:${escapeHtml(site.contactEmail)}">${escapeHtml(site.contactEmail)}</a></span>
        </div>
        <div class="copy-row mt-md">
          <code>${escapeHtml(policyUrl)}</code>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(policyUrl)}">
            <span data-copy-label>Copy policy URL</span>
          </button>
          <a class="btn" href="/apps/${slug}/">Back to ${escapeHtml(app.name)}</a>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container prose">
        <section>
          <h2>1. Data Collection Summary</h2>
          <p>${escapeHtml(app.dataSafety?.dataCollectedSummary || "This application collects minimal data needed to provide its core utility.")}</p>
          <ul>
            <li><strong>Collects personal data off-device:</strong> ${app.dataSafety?.collectsPersonalData ? "Yes (see details above)" : "No"}</li>
            <li><strong>Shares user data with third parties for marketing:</strong> ${app.dataSafety?.sharesDataWithThirdParties ? "Yes" : "No"}</li>
          </ul>
        </section>

        <section>
          <h2>2. Permissions Requested</h2>
          <ul>${permissions}</ul>
        </section>

        <section>
          <h2>3. Third-Party Services</h2>
          <ul>${thirdParty}</ul>
        </section>

        <section>
          <h2>4. Data Deletion &amp; General Policy</h2>
          <p>
            For general practices, children&rsquo;s privacy, and security details, review the
            <a href="/privacy/">${escapeHtml(site.brandName)} Privacy Policy</a> and
            <a href="/data-deletion/">Data Deletion Policy</a>.
          </p>
        </section>
      </div>
    </section>
  `;

  return renderLayout({
    title: `${app.name} Privacy Policy${titleSuffix} | ${site.brandName}`,
    description: `Privacy Policy for ${app.name}, an Android app by ${site.brandName}.`,
    canonicalPath,
    activeNav: "privacy",
    content,
  });
}

function renderPolicySection(section) {
  const paragraphs = (section.paragraphs || [])
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("\n          ");
  const bullets = (section.bullets || []).length
    ? `<ul>\n            ${section.bullets
        .map((item) =>
          item.label
            ? `<li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.text)}</li>`
            : `<li>${escapeHtml(item.text)}</li>`,
        )
        .join("\n            ")}\n          </ul>`
    : "";
  const afterParagraphs = (section.afterParagraphs || [])
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("\n          ");
  const links = (section.links || [])
    .map(
      (link) =>
        `<p>${escapeHtml(link.prefix || "")}<a href="${escapeHtml(link.href)}" rel="noopener noreferrer" target="_blank">${escapeHtml(link.label)}</a>${escapeHtml(link.suffix || "")}</p>`,
    )
    .join("\n          ");
  const contact = section.contactEmail
    ? `<p><strong>Email:</strong> <a href="mailto:${escapeHtml(section.contactEmail)}">${escapeHtml(section.contactEmail)}</a></p>`
    : "";

  return `<section>
          <h2>${escapeHtml(section.heading)}</h2>
          ${paragraphs}
          ${bullets}
          ${afterParagraphs}
          ${links}
          ${contact}
        </section>`;
}

function renderProjectPrivacyPolicyPage(project, policy) {
  const slug = encodeURIComponent(project.slug);
  const canonicalPath = `/apps/${slug}/privacy-policy/`;
  const policyUrl = `${site.baseUrl}${canonicalPath}`;
  const packageId = policy.packageId || project.packageId;
  const sectionsHtml = policy.sections.map(renderPolicySection).join("\n\n        ");

  const content = `
    <section class="doc-header">
      <div class="container">
        <span class="eyebrow">${shieldIconSvg()}<span>App Privacy Policy</span></span>
        <h1 id="main-heading" tabindex="-1">${escapeHtml(policy.appName)} &mdash; Privacy Policy</h1>
        <p class="hero-lead">${escapeHtml(policy.intro)}</p>
        <div class="doc-meta">
          <span><strong>Effective Date:</strong> ${escapeHtml(policy.effectiveDate)}</span>
          ${packageId ? `<span><strong>Package ID:</strong> <code>${escapeHtml(packageId)}</code></span>` : ""}
          ${policy.version ? `<span><strong>Version:</strong> ${escapeHtml(policy.version)}</span>` : ""}
          <span><strong>Support:</strong> <a href="mailto:${escapeHtml(policy.supportEmail)}">${escapeHtml(policy.supportEmail)}</a></span>
        </div>
        <div class="copy-row mt-md">
          <code>${escapeHtml(policyUrl)}</code>
          <button type="button" class="copy-btn" data-copy-value="${escapeHtml(policyUrl)}">
            <span data-copy-label>Copy policy URL</span>
          </button>
          <a class="btn" href="/apps/${slug}/">Back to ${escapeHtml(project.name)}</a>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container prose">
        ${sectionsHtml}
      </div>
    </section>
  `;

  return renderLayout({
    title: `${policy.appName} Privacy Policy | ${site.brandName}`,
    description: `Privacy Policy for ${policy.appName}, an application by ${site.brandName}.`,
    canonicalPath,
    activeNav: "privacy",
    content,
  });
}

function writePage(relPath, html) {
  const fullPath = join(distDir, relPath);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, html, "utf8");
}

function buildSitemap(routes) {
  const urls = routes
    .map(
      (route) => `  <url>
    <loc>${escapeHtml(`${site.baseUrl}${route}`)}</loc>
    <lastmod>${escapeHtml(site.effectiveDateISO)}</lastmod>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });
cpSync(staticDir, distDir, { recursive: true });

writePage("index.html", renderHomePage());
writePage("apps/index.html", renderAppsPage());
writePage("support/index.html", renderSupportPage());
writePage("privacy/index.html", renderPrivacyPage());
writePage("data-deletion/index.html", renderDataDeletionPage());
writePage("terms/index.html", renderTermsPage());
writePage("404.html", renderNotFoundPage());

const routes = ["/", "/apps/", "/support/", "/privacy/", "/data-deletion/", "/terms/"];

for (const project of catalog) {
  if (!project.slug || !project.name) {
    throw new Error(`Invalid catalog entry: ${JSON.stringify(project)}`);
  }
  const safeSlug = encodeURIComponent(project.slug);
  const canonicalPath = `/apps/${safeSlug}/`;
  if (routes.includes(canonicalPath)) {
    throw new Error(`Duplicate app or project slug: ${project.slug}`);
  }

  writePage(`apps/${safeSlug}/index.html`, renderLayout({
    title: `${project.name} | ${site.brandName}`,
    description: project.tagline || project.description,
    canonicalPath,
    activeNav: "apps",
    portfolio: true,
    content: renderProject(project),
  }));
  routes.push(canonicalPath);
}

for (const project of projects) {
  const policy = appPrivacyPolicies[project.slug];
  if (!policy) continue;
  const safeSlug = encodeURIComponent(project.slug);
  writePage(`apps/${safeSlug}/privacy-policy/index.html`, renderProjectPrivacyPolicyPage(project, policy));
  routes.push(`/apps/${safeSlug}/privacy-policy/`);
}

for (const app of apps) {
  const safeSlug = encodeURIComponent(app.slug);
  writePage(`apps/${safeSlug}/privacy-policy/index.html`, renderAppPrivacyPage(app, `/apps/${safeSlug}/privacy-policy/`));
  routes.push(`/apps/${safeSlug}/privacy-policy/`);
  writePage(`apps/${safeSlug}/privacy/index.html`, renderAppPrivacyPage(app, `/apps/${safeSlug}/privacy/`, " (Legacy URL)"));
  routes.push(`/apps/${safeSlug}/privacy/`);
}

writeFileSync(join(distDir, "sitemap.xml"), buildSitemap(routes), "utf8");
console.log(`Built ${routes.length} routes + 404.html into dist/`);
