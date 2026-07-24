# Selenium Automation Framework & CI/CD Guide

## Overview
This directory contains a complete enterprise-grade Selenium automation framework designed to run 400+ E2E tests against the live GitHub Pages deployment.

## Folder Structure
- `config/`: Environment configurations.
- `data/`: Master test data (470+ test definitions).
- `pages/`: Page Object Model (POM) classes.
- `tests/`: Test suites.
- `utils/`: Reporting, Logging, and Screenshot utilities.
- `reports/`: Execution results (Excel, HTML, JSON, MD).

## Local Execution
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set environment variables (optional):
   - `BASE_URL`: URL to test against (defaults to localhost).
   - `HEADLESS`: `true` or `false`.
3. Run tests:
   ```bash
   npm run test:e2e
   ```

## CI/CD Execution
The pipeline is fully automated via GitHub Actions in `.github/workflows/deploy-and-test.yml`.
- **Trigger**: Every push to `main`, pull request, or manual dispatch.
- **Stages**: Build -> Deploy -> Verify -> Test -> Report -> Artifacts.

## Troubleshooting
- **Deployment Fails**: Check Vite build logs and GitHub Pages environment settings.
- **Tests Fail**: 
    - Check `automation-reports` artifact in GitHub Actions.
    - Inspect `execution-report.html` for failure details and screenshots.
    - Verify `BASE_URL` is accessible.
- **Low Pass Rate**: If pass rate < 95%, the workflow will fail as per requirements.
