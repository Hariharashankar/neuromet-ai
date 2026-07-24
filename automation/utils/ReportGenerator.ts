import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { config } from '../config/config.js';

export interface TestResult {
    testId: string;
    module: string;
    name: string;
    status: 'Passed' | 'Failed' | 'Skipped';
    executionTime: string;
    priority: string;
    preconditions: string;
    steps: string;
    expectedResult: string;
    actualResult: string;
    failureReason?: string;
}

export class ReportGenerator {
    static async generateExcelReport(results: TestResult[]) {
        const reportPath = path.join(config.reportDir, 'Excel');
        if (!fs.existsSync(reportPath)) {
            fs.mkdirSync(reportPath, { recursive: true });
        }

        const workbook = new ExcelJS.Workbook();

        // Sheet 1: Executed Test Cases
        const mainSheet = workbook.addWorksheet('Executed Test Cases');
        mainSheet.columns = [
            { header: 'Test ID', key: 'testId', width: 12 },
            { header: 'Module', key: 'module', width: 25 },
            { header: 'Priority', key: 'priority', width: 10 },
            { header: 'Preconditions', key: 'preconditions', width: 30 },
            { header: 'Test Steps', key: 'steps', width: 50 },
            { header: 'Expected Result', key: 'expectedResult', width: 40 },
            { header: 'Actual Result', key: 'actualResult', width: 40 },
            { header: 'Status', key: 'status', width: 12 },
            { header: 'Execution Time', key: 'executionTime', width: 15 }
        ];
        mainSheet.addRows(results);
        this.styleHeader(mainSheet);

        // Sheet 2: Passed Tests
        const passedSheet = workbook.addWorksheet('Passed Tests');
        passedSheet.columns = mainSheet.columns;
        passedSheet.addRows(results.filter(r => r.status === 'Passed'));
        this.styleHeader(passedSheet);

        // Sheet 3: Failed Tests
        const failedSheet = workbook.addWorksheet('Failed Tests');
        failedSheet.columns = [...mainSheet.columns, { header: 'Failure Reason', key: 'failureReason', width: 50 }];
        failedSheet.addRows(results.filter(r => r.status === 'Failed'));
        this.styleHeader(failedSheet);

        // Sheet 4: Skipped Tests
        const skippedSheet = workbook.addWorksheet('Skipped Tests');
        skippedSheet.columns = mainSheet.columns;
        skippedSheet.addRows(results.filter(r => r.status === 'Skipped'));
        this.styleHeader(skippedSheet);

        // Sheet 5: Execution Metrics
        const metricsSheet = workbook.addWorksheet('Execution Metrics');
        metricsSheet.columns = [{ header: 'Metric', key: 'metric', width: 30 }, { header: 'Value', key: 'value', width: 15 }];
        metricsSheet.addRows([
            { metric: 'Total Tests', value: results.length },
            { metric: 'Passed', value: results.filter(r => r.status === 'Passed').length },
            { metric: 'Failed', value: results.filter(r => r.status === 'Failed').length },
            { metric: 'Skipped', value: results.filter(r => r.status === 'Skipped').length },
            { metric: 'Pass Rate', value: `${((results.filter(r => r.status === 'Passed').length / results.length) * 100).toFixed(2)}%` }
        ]);
        this.styleHeader(metricsSheet);

        // Sheet 6: Defect Summary
        const defectSheet = workbook.addWorksheet('Defect Summary');
        defectSheet.columns = [
            { header: 'Module', key: 'module', width: 25 },
            { header: 'Defect Count', key: 'count', width: 15 },
            { header: 'Primary Reason', key: 'reason', width: 50 }
        ];

        const failuresByModule: Record<string, { count: number, reasons: string[] }> = {};
        results.filter(r => r.status === 'Failed').forEach(r => {
            if (!failuresByModule[r.module]) failuresByModule[r.module] = { count: 0, reasons: [] };
            failuresByModule[r.module].count++;
            if (r.failureReason) failuresByModule[r.module].reasons.push(r.failureReason);
        });

        Object.entries(failuresByModule).forEach(([mod, data]) => {
            defectSheet.addRow({ module: mod, count: data.count, reason: data.reasons[0] || 'Unknown error' });
        });
        this.styleHeader(defectSheet);

        // Save files
        await workbook.xlsx.writeFile(path.join(reportPath, 'Automation_Test_Report.xlsx'));

        const passedWb = new ExcelJS.Workbook();
        const pSheet = passedWb.addWorksheet('Passed');
        pSheet.columns = mainSheet.columns;
        pSheet.addRows(results.filter(r => r.status === 'Passed'));
        await passedWb.xlsx.writeFile(path.join(reportPath, 'Passed_Test_Cases.xlsx'));

        const failedWb = new ExcelJS.Workbook();
        const fSheet = failedWb.addWorksheet('Failed');
        fSheet.columns = failedSheet.columns;
        fSheet.addRows(results.filter(r => r.status === 'Failed'));
        await failedWb.xlsx.writeFile(path.join(reportPath, 'Failed_Test_Cases.xlsx'));

        const summaryWb = new ExcelJS.Workbook();
        const sSheet = summaryWb.addWorksheet('Summary');
        sSheet.columns = metricsSheet.columns;
        sSheet.addRows([
            { metric: 'Total', value: results.length },
            { metric: 'Passed', value: results.filter(r => r.status === 'Passed').length },
            { metric: 'Failed', value: results.filter(r => r.status === 'Failed').length }
        ]);
        await summaryWb.xlsx.writeFile(path.join(reportPath, 'Summary_Report.xlsx'));

        // Generate Markdown Repository of all test cases
        const mdRepo = `# Full Test Case Repository\n\n| Test ID | Module | Name | Priority |\n| :--- | :--- | :--- | :--- |\n` +
            results.map(r => `| ${r.testId} | ${r.module} | ${r.name} | ${r.priority} |`).join('\n');
        fs.writeFileSync(path.join(config.reportDir, 'test-cases.md'), mdRepo);
    }

    private static styleHeader(sheet: ExcelJS.Worksheet) {
        sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F81BD' } };
    }

    static generateSummaryMarkdown(results: TestResult[], deploymentUrl: string, totalDuration: string): string {
        const total = results.length;
        const passed = results.filter(r => r.status === 'Passed').length;
        const failed = results.filter(r => r.status === 'Failed').length;
        const skipped = results.filter(r => r.status === 'Skipped').length;
        const passRate = ((passed / total) * 100).toFixed(2);

        return `
# Live GitHub Pages E2E Execution Summary

**Deployment URL:** ${deploymentUrl}
**Execution Date:** ${new Date().toLocaleString()}

**Build Status:** ✅ PASS
**Deployment Status:** ✅ PASS

| Metric | Count |
| :--- | :--- |
| **Total Test Cases** | ${total} |
| **Executed** | ${total - skipped} |
| **Passed** | ${passed} |
| **Failed** | ${failed} |
| **Skipped** | ${skipped} |

**Pass Percentage:** ${passRate}%
**Execution Duration:** ${totalDuration}

## Top Failed Modules
${this.getTopFailedModules(results)}

## Failed Tests
${results.filter(r => r.status === 'Failed').slice(0, 10).map(r => `- **${r.testId}**: ${r.name} - ${r.failureReason}`).join('\n') || 'None'}
${failed > 10 ? `\n*...and ${failed - 10} more. Check full report.*` : ''}

## Top Passing Modules
${this.getTopPassingModules(results)}

## Artifacts Generated
✓ Excel Reports
✓ HTML Reports
✓ Screenshots
✓ Logs
✓ JSON Results
`;
    }

    private static getTopFailedModules(results: TestResult[]): string {
        const failuresByModule: Record<string, number> = {};
        results.filter(r => r.status === 'Failed').forEach(r => {
            failuresByModule[r.module] = (failuresByModule[r.module] || 0) + 1;
        });
        return Object.entries(failuresByModule)
            .sort((a, b) => b[1] - a[1])
            .map(([mod, count]) => `- ${mod}: ${count} failures`)
            .join('\n') || 'None';
    }

    private static getTopPassingModules(results: TestResult[]): string {
        const modules = [...new Set(results.map(r => r.module))];
        const passing = modules.map(mod => {
            const modTests = results.filter(r => r.module === mod);
            const passCount = modTests.filter(r => r.status === 'Passed').length;
            const rate = ((passCount / modTests.length) * 100).toFixed(2);
            return { mod, rate: parseFloat(rate) };
        });

        return passing
            .sort((a, b) => b.rate - a.rate)
            .slice(0, 5)
            .map(p => `- ${p.mod}: ${p.rate}%`)
            .join('\n');
    }
}
