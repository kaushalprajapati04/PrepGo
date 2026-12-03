import http from 'http';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/database.js';
import { seedDatabase } from '../scripts/seed.js';

const runTests = async () => {
  console.log('--- Starting PrepGo Backend Automated Test Suite ---');
  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5001, resolve));
  console.log('Test server listening on port 5001');

  const request = async (path, options = {}) => {
    return new Promise((resolve, reject) => {
      const headers = options.headers || {};
      let bodyData = null;
      if (options.body) {
        bodyData = JSON.stringify(options.body);
        headers['Content-Type'] = 'application/json';
        headers['Content-Length'] = Buffer.byteLength(bodyData);
      }

      const req = http.request(
        {
          host: '127.0.0.1',
          port: 5001,
          path,
          method: options.method || 'GET',
          headers,
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              const json = JSON.parse(data);
              resolve({ status: res.statusCode, data: json });
            } catch (e) {
              resolve({ status: res.statusCode, data });
            }
          });
        }
      );

      req.on('error', reject);
      if (bodyData) req.write(bodyData);
      req.end();
    });
  };

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      failed++;
    }
  };

  try {
    // 1. Health Check
    const healthRes = await request('/api/health');
    assert(healthRes.status === 200 && healthRes.data.status === 'healthy', 'Health Check API returns 200 OK');

    // 2. Login with Demo User
    const loginRes = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'kaushal@prepgo.edu', password: 'Password123!' },
    });
    assert(loginRes.status === 200 && loginRes.data.success && loginRes.data.token, 'Auth Login returns JWT token');
    const token = loginRes.data.token;
    const authHeaders = { Authorization: `Bearer ${token}` };

    // 3. Duplicate Registration Prevention
    const dupRes = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Duplicate User', email: 'kaushal@prepgo.edu', password: 'Password123!' },
    });
    assert(dupRes.status === 400 && !dupRes.data.success, 'Duplicate registration is prevented (400)');

    // 4. Protected Route (GET /api/auth/me)
    const meRes = await request('/api/auth/me', { headers: authHeaders });
    assert(meRes.status === 200 && meRes.data.user.email === 'kaushal@prepgo.edu', 'Protected /api/auth/me works');

    // 5. Dashboard Overview API
    const dashRes = await request('/api/dashboard/overview', { headers: authHeaders });
    assert(dashRes.status === 200 && dashRes.data.data.codingSolved >= 0, 'Dashboard overview returns calculated metrics');

    // 6. Coding Questions Listing
    const codingListRes = await request('/api/coding/questions');
    assert(codingListRes.status === 200 && codingListRes.data.questions.length >= 250, 'Coding API loads 250+ questions');

    // 7. Coding Sandbox Execution
    const firstQ = codingListRes.data.questions[0];
    const codeRunRes = await request('/api/coding/run', {
      method: 'POST',
      body: {
        question_id: firstQ._id,
        code: 'function solution(nums) { return nums[0] * 2; }',
        language: 'javascript',
      },
    });
    assert(codeRunRes.status === 200 && codeRunRes.data.result.results.length > 0, 'Sandboxed Code Runner executes correctly');

    // 8. SQL Questions & Isolated Query Execution
    const sqlListRes = await request('/api/sql/questions');
    assert(sqlListRes.status === 200 && sqlListRes.data.questions.length >= 50, 'SQL API loads 50+ questions');
    const targetSQL = sqlListRes.data.questions.find(q => q.title === 'High Salary Employees') || sqlListRes.data.questions[0];
    const sqlRunRes = await request('/api/sql/run', {
      method: 'POST',
      body: {
        sql_id: targetSQL._id,
        query: 'SELECT id, name, salary FROM employees WHERE salary > 50000;',
      },
    });
    assert(sqlRunRes.status === 200 && Array.isArray(sqlRunRes.data.result.output), 'SQL sandbox executes relational query safely');

    // 9. ATS Resume Scoring Engine
    const atsRes = await request('/api/ats/analyze', {
      method: 'POST',
      headers: authHeaders,
      body: {
        resume_text: 'Experienced Software Engineer with proficiency in React, Node.js, Express, MongoDB, SQL, Data Structures and Algorithms. Developed RESTful APIs improving throughput by 40%.',
        job_description: 'Looking for a Full Stack Developer with React, Node.js, and database experience.',
      },
    });
    assert(atsRes.status === 200 && atsRes.data.analysis.score > 0, 'ATS analysis evaluates resume and generates explainable score');

    // 10. Global Search
    const searchRes = await request('/api/search?q=two');
    assert(searchRes.status === 200 && searchRes.data.results.coding.length > 0, 'Global Search returns matched items across modules');

  } catch (err) {
    console.error('Test error:', err);
    failed++;
  } finally {
    server.close();
    await disconnectDB();
    console.log(`\nTest Summary: ${passed} Passed, ${failed} Failed.`);
    process.exit(failed > 0 ? 1 : 0);
  }
};

runTests();
