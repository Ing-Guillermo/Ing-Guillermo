<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/header-dark.svg">
  <img src="./assets/header-light.svg" width="100%" alt="Guillermo Jerez, Software Engineer. Mobile apps, web apps, APIs, infrastructure and IoT prototypes. Open to opportunities.">
</picture>
</p>

I build complete products: mobile and web apps, the APIs behind them, the infrastructure they run on, and IoT prototypes. My recent products start from a production-grade monorepo template I maintain, so contracts, tests, security checks, observability and infrastructure as code are there from the first commit, not added at the end.

**Now:** building an English-learning app for Spanish speakers with Expo, NestJS, PostgreSQL and AI feedback on speaking and writing. **Open to opportunities:** the quickest way to reach me is [email](mailto:jerezbrocaguille@gmail.com).

<!-- network-map:start -->
## Network map

<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/map-dark.svg"><img src="./assets/map-light.svg" width="100%" alt="Network map: 1 product and the 4 technologies they run on. ResQNote: Expo, React Native, Express, PostgreSQL."></picture>
<!-- network-map:end -->

## Service report

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/report-dark.svg">
  <img src="./assets/report-light.svg" width="100%" alt="Activity over the last 12 months across all my repositories, private included: commits, merged pull requests, active days, repositories and languages. The same figures are written below.">
</picture>

<!-- service-report:start -->
<sub><b>434</b> commits · <b>151</b> pull requests merged · <b>63</b> active days · <b>12</b> repositories (11 private) in the last 12 months · TypeScript 79.6% · JavaScript 13.5%. Generated from the GitHub API on 18 Dec 2026.</sub>
<!-- service-report:end -->

<!-- line-guide:start -->
## Line guide

Every line on the map, in the same order. The source code of these products is private; I am happy to walk you through any of it.

<table>
  <tr>
    <td width="44" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/lines/q-dark.svg"><img src="./assets/lines/q-light.svg" width="32" alt="Q line"></picture></td>
    <td valign="top"><b>ResQNote</b><br>Offline-first app for paramedics to record service data, with voice input and PDF reports.<br><sub>Expo · React Native · Express · PostgreSQL  +  WatermelonDB</sub></td>
  </tr>
</table>
<!-- line-guide:end -->

## How I build

- **Contract-first APIs.** The OpenAPI document is generated from Zod schemas and controllers, and clients use types generated from it, so a call that drifts from the contract does not compile.
- **Quality gates on every change.** Strict TypeScript, ESLint, unit tests with Vitest and Jest, API tests with Supertest, end-to-end tests with Playwright, and Conventional Commits.
- **Security in the pipeline.** CodeQL, DAST scans, secret scanning and Dependabot in CI; argon2 password hashing, Helmet and rate limiting in the API.
- **Automated delivery.** GitHub Actions for CI/CD, Docker images, release-please for versioned releases, and EAS builds and over-the-air updates, with rollback, for the mobile apps.
- **Observability from day one.** OpenTelemetry traces and metrics, Prometheus, Grafana, Sentry, uptime checks and alerts.
- **Infrastructure as code.** Terraform on DigitalOcean: VPC, server, managed PostgreSQL, firewalls, DNS and monitoring.
- **Written decisions.** Product definitions, architecture decision records, and guides for deployment, incident response and disaster recovery.

## Toolbox

<!-- toolbox:start -->
<picture><source media="(prefers-color-scheme: dark)" srcset="./assets/toolbox-dark.svg"><img src="./assets/toolbox-light.svg" width="100%" alt="Toolbox. Interfaces: Expo (Router, EAS), React Native, Flutter, React, Vite, Next.js, Astro, Tailwind CSS, Bootstrap. Services: NestJS, Express, Django, Prisma, Zod, OpenAPI, BullMQ, Stripe, LLM APIs (OpenAI, Groq, Claude). Data: PostgreSQL, Redis, SQLite, WatermelonDB, Supabase, MySQL. Platform: Docker, GitHub Actions, Terraform, DigitalOcean, Azure, Vercel, OpenTelemetry, Prometheus, Grafana, Sentry, Linux, Bash. Languages: TypeScript, JavaScript, Python, Dart, SQL, PHP, C++ (Arduino). Testing: Vitest, Jest, Testing Library, Supertest, Playwright. Hardware: ESP32, Arduino, Raspberry Pi, Networking."></picture>

<details>
<summary>Toolbox as text</summary>

- **Interfaces:** Expo (Router, EAS), React Native, Flutter, React, Vite, Next.js, Astro, Tailwind CSS, Bootstrap
- **Services:** NestJS, Express, Django, Prisma, Zod, OpenAPI, BullMQ, Stripe, LLM APIs (OpenAI, Groq, Claude)
- **Data:** PostgreSQL, Redis, SQLite, WatermelonDB, Supabase, MySQL
- **Platform:** Docker, GitHub Actions, Terraform, DigitalOcean, Azure, Vercel, OpenTelemetry, Prometheus, Grafana, Sentry, Linux, Bash
- **Languages:** TypeScript, JavaScript, Python, Dart, SQL, PHP, C++ (Arduino)
- **Testing:** Vitest, Jest, Testing Library, Supertest, Playwright
- **Hardware:** ESP32, Arduino, Raspberry Pi, Networking

</details>
<!-- toolbox:end -->

## Contact

<!-- contact:start -->
<a href="mailto:jerezbrocaguille@gmail.com"><img src="./assets/contact/email.svg" height="56" alt="Email: jerezbrocaguille@gmail.com"></a>
<a href="#contact"><img src="./assets/contact/linkedin.svg" height="56" alt="LinkedIn"></a>
<a href="https://github.com/Ing-Guillermo"><img src="./assets/contact/github.svg" height="56" alt="GitHub: github.com/Ing-Guillermo"></a>
<a href="#contact"><img src="./assets/contact/portfolio.svg" height="56" alt="Portfolio"></a>
<!-- contact:end -->

<sub>The images on this page are drawn by [scripts/build.mjs](scripts/build.mjs) and refreshed daily by a GitHub Actions workflow from my repositories, private ones included.</sub>
