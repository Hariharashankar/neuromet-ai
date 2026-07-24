# Enterprise Automation Framework & CI/CD Guide

## Overview
This directory contains a complete enterprise-grade automation framework designed to run **1200+ E2E tests** against the live GitHub Pages deployment. The suite covers Selenium (Web), Appium (Mobile Web), Load, and Vulnerability categories.

## Folder Structure
- `config/`: Environment configurations.
- `data/`: Master test data (1200+ test definitions).
- `pages/`: Page Object Model (POM) classes.
- `tests/`: Test suites (Mocha/Selenium, k6 Load Tests).
- `utils/`: Reporting (Excel/HTML), Logging, and Screenshot utilities.
- `reports/`: Execution results (Excel, HTML, JSON, MD).

## Local Execution
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Set environment variables** (optional):
   - `BASE_URL`: URL to test against.
   - `HEADLESS`: `true` or `false`.
3. **Run E2E tests**:
   ```bash
   npm run test:e2e
   ```
4. **Run Load tests** (requires k6):
   ```bash
   k6 run automation/tests/load-test.js
   ```

## CI/CD Execution
The pipeline is fully automated via GitHub Actions in `.github/workflows/deploy-and-test.yml`.
- **Trigger**: Every push to `main`, pull request, or manual dispatch.
- **Stages**: Build -> Deploy -> Verify -> Test -> Report -> Artifacts.
- **Pass/Fail Logic**: The workflow fails if deployment fails or if the overall pass rate is below **95%**.

## Troubleshooting
- **Deployment Fails**: Check Vite build logs and GitHub Pages environment settings.
- **Tests Fail**: 
    - Check `automation-reports` artifact in GitHub Actions.
    - Inspect `execution-report.html` for failure details and screenshots.
    - Verify `BASE_URL` is accessible.
- **Low Pass Rate**: If pass rate < 95%, the workflow will fail as per requirements.
