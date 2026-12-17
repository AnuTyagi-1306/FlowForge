# Security Policy

## Supported versions

Only the latest commit on `main` is supported.

## Reporting a vulnerability

Please do not open a public issue. Report it privately through the repository's
**Security** tab, using **Report a vulnerability**.

Include what you found, how to reproduce it and what it affects.

## What this repository checks

- Dependabot proposes dependency updates every week.
- OSV-Scanner checks dependencies for known vulnerabilities.
- CodeQL analyses the JavaScript code.
- `sbom.spdx.json` lists the dependencies. It was generated with Syft and reflects the lockfile at that time.
