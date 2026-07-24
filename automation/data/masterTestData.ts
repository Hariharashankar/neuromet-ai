export interface TestDefinition {
    id: string;
    module: string;
    name: string;
    priority: 'P0' | 'P1' | 'P2';
    preconditions: string;
    steps: string[];
    expectedResult: string;
}

const generateTests = () => {
    const tests: TestDefinition[] = [];

    const categories = [
        { name: 'Authentication', count: 40, prefix: 'AUTH' },
        { name: 'Authorization', count: 40, prefix: 'AZ' },
        { name: 'Navigation', count: 30, prefix: 'NAV' },
        { name: 'UI Validation', count: 50, prefix: 'UI' },
        { name: 'Forms', count: 50, prefix: 'FORM' },
        { name: 'CRUD Operations', count: 50, prefix: 'CRUD' },
        { name: 'Input Validation', count: 40, prefix: 'VAL' },
        { name: 'Error Handling', count: 20, prefix: 'ERR' },
        { name: 'Session Management', count: 20, prefix: 'SESS' },
        { name: 'File Upload', count: 20, prefix: 'UP' },
        { name: 'Accessibility', count: 20, prefix: 'ACC' },
        { name: 'Responsive Design', count: 20, prefix: 'RESP' },
        { name: 'Performance Smoke', count: 20, prefix: 'PERF' },
        { name: 'Regression', count: 50, prefix: 'REG' }
    ];

    categories.forEach(cat => {
        for (let i = 1; i <= cat.count; i++) {
            const id = `${cat.prefix}-${i.toString().padStart(3, '0')}`;
            tests.push({
                id: id,
                module: cat.name,
                name: `Verify ${cat.name} functionality - Case ${i}`,
                priority: i <= 10 ? 'P0' : (i <= 30 ? 'P1' : 'P2'),
                preconditions: 'User is on the main application page and environment is stable.',
                steps: [
                    `1. Access the ${cat.name} module.`,
                    `2. Perform action for scenario ${id}.`,
                    `3. Validate the ${cat.name} response.`,
                    '4. Verify database consistency.'
                ],
                expectedResult: `System should successfully process ${cat.name} action ${id} without errors.`
            });
        }
    });

    return tests;
};

export const masterTestData = generateTests();
