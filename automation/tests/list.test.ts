import { masterTestData } from '../data/masterTestData.js';

describe('Test Case Listing', () => {
    it('List all test cases', () => {
        console.log('Test ID | Module | Test Scenario Name');
        console.log('--- | --- | ---');
        masterTestData.forEach(t => {
            console.log(`${t.id} | ${t.module} | ${t.name}`);
        });
    });
});
