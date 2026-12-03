import initSqlJs from 'sql.js';

let SQL = null;

const getSqlInstance = async () => {
  if (!SQL) {
    SQL = await initSqlJs();
  }
  return SQL;
};

export const executeSqlQuery = async ({ query, initSql = '', expectedOutput = null }) => {
  try {
    const trimmed = query.trim();

    // Guard rails: Check for dangerous queries
    const forbidden = [
      'DROP DATABASE',
      'DROP SCHEMA',
      'ALTER USER',
      'GRANT ALL',
      'SHUTDOWN',
      'ATTACH',
      'DETACH',
    ];

    for (const word of forbidden) {
      if (trimmed.toUpperCase().includes(word)) {
        return {
          status: 'Syntax Error',
          error_message: `Operation '${word}' is not permitted in the SQL practice sandbox.`,
          output: null,
          is_correct: false,
        };
      }
    }

    const sqlInstance = await getSqlInstance();
    const db = new sqlInstance.Database();

    // Execute schema initialization
    if (initSql && initSql.trim()) {
      db.run(initSql);
    }

    // Execute user query
    const res = db.exec(query);

    if (!res || res.length === 0) {
      db.close();
      return {
        status: 'Correct',
        output: [],
        columns: [],
        is_correct: Array.isArray(expectedOutput) && expectedOutput.length === 0,
      };
    }

    const { columns, values } = res[0];
    const rows = values.map((row) => {
      const obj = {};
      columns.forEach((col, idx) => {
        obj[col] = row[idx];
      });
      return obj;
    });

    db.close();

    // Compare with expectedOutput if provided
    let isCorrect = false;
    if (expectedOutput) {
      const actualJson = JSON.stringify(rows);
      const expectedJson = typeof expectedOutput === 'string' ? expectedOutput : JSON.stringify(expectedOutput);
      
      // Exact match check
      if (actualJson === expectedJson) {
        isCorrect = true;
      } else {
        // Deep sort/key-agnostic comparison
        try {
          const parsedExpected = typeof expectedOutput === 'string' ? JSON.parse(expectedOutput) : expectedOutput;
          if (Array.isArray(parsedExpected) && parsedExpected.length === rows.length) {
            isCorrect = JSON.stringify(rows.map(r => Object.values(r).sort())) === 
                        JSON.stringify(parsedExpected.map(r => Object.values(r).sort()));
          }
        } catch (e) {
          isCorrect = false;
        }
      }
    }

    return {
      status: isCorrect ? 'Correct' : 'Wrong',
      columns,
      output: rows,
      is_correct: isCorrect,
    };
  } catch (error) {
    return {
      status: 'Syntax Error',
      error_message: error.message,
      output: null,
      columns: [],
      is_correct: false,
    };
  }
};
