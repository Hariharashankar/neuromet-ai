import { masterTestData } from '../data/masterTestData.js';

console.log('Test ID | Module | Test Scenario Name');
console.log('--- | --- | ---');
masterTestData.forEach(t => {
    console.log(`${t.id} | ${t.module} | ${t.name}`);
});
