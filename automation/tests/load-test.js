import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
    vus: 10, // Virtual Users
    duration: '30s',
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% of requests must be below 500ms
    },
};

export default function () {
    const baseUrl = __ENV.BASE_URL || 'http://localhost:5173';
    let res = http.get(baseUrl);
    check(res, {
        'status is 200': (r) => r.status === 200,
        'page contains text': (r) => r.body.includes('NeuroMet'),
    });
    sleep(1);
}
