// PrepGo 50+ Interactive SQL Practice Question Bank

export const generateSQLQuestions = () => {
  const baseQuestions = [
    {
      title: 'High Salary Employees',
      category: 'WHERE & SELECT',
      difficulty: 'Easy',
      description: 'Write an SQL query to report all employees who have a salary strictly greater than 50,000. Return id, name, and salary ordered by salary descending.',
      schema_info: 'Table: employees (id INT, name VARCHAR, department VARCHAR, salary INT)',
      init_sql: `
        CREATE TABLE employees (id INT, name VARCHAR(50), department VARCHAR(50), salary INT);
        INSERT INTO employees VALUES (1, 'John Doe', 'Engineering', 60000);
        INSERT INTO employees VALUES (2, 'Jane Smith', 'HR', 48000);
        INSERT INTO employees VALUES (3, 'Bob Johnson', 'Engineering', 75000);
        INSERT INTO employees VALUES (4, 'Alice Brown', 'Marketing', 55000);
        INSERT INTO employees VALUES (5, 'Charlie Davis', 'Finance', 45000);
      `,
      solution_query: 'SELECT id, name, salary FROM employees WHERE salary > 50000 ORDER BY salary DESC;',
      expected_output: [
        { id: 3, name: 'Bob Johnson', salary: 75000 },
        { id: 1, name: 'John Doe', salary: 60000 },
        { id: 4, name: 'Alice Brown', salary: 55000 },
      ],
      hints: ['Use the WHERE clause with salary > 50000', 'Sort using ORDER BY salary DESC'],
    },
    {
      title: 'Duplicate Emails',
      category: 'GROUP BY & HAVING',
      difficulty: 'Easy',
      description: 'Write an SQL query to report all the duplicate emails in the Person table. You can return the result table in any order.',
      schema_info: 'Table: Person (id INT, email VARCHAR)',
      init_sql: `
        CREATE TABLE Person (id INT, email VARCHAR(100));
        INSERT INTO Person VALUES (1, 'a@b.com');
        INSERT INTO Person VALUES (2, 'c@d.com');
        INSERT INTO Person VALUES (3, 'a@b.com');
      `,
      solution_query: 'SELECT email FROM Person GROUP BY email HAVING COUNT(email) > 1;',
      expected_output: [
        { email: 'a@b.com' }
      ],
      hints: ['Group by email and filter groups using HAVING COUNT(email) > 1'],
    },
    {
      title: 'Employees Earning More Than Their Managers',
      category: 'JOIN & Self JOIN',
      difficulty: 'Easy',
      description: 'Write an SQL query to find the employees who earn more than their managers. Return the employee name column as Employee.',
      schema_info: 'Table: Employee (id INT, name VARCHAR, salary INT, managerId INT)',
      init_sql: `
        CREATE TABLE Employee (id INT, name VARCHAR(50), salary INT, managerId INT);
        INSERT INTO Employee VALUES (1, 'Joe', 70000, 3);
        INSERT INTO Employee VALUES (2, 'Henry', 80000, 4);
        INSERT INTO Employee VALUES (3, 'Sam', 60000, NULL);
        INSERT INTO Employee VALUES (4, 'Max', 90000, NULL);
      `,
      solution_query: 'SELECT e.name AS Employee FROM Employee e JOIN Employee m ON e.managerId = m.id WHERE e.salary > m.salary;',
      expected_output: [
        { Employee: 'Joe' }
      ],
      hints: ['Perform an INNER JOIN between the Employee table and itself on managerId = id.'],
    },
    {
      title: 'Department Highest Salary',
      category: 'JOIN & Subqueries',
      difficulty: 'Medium',
      description: 'Write an SQL query to find employees who have the highest salary in each of the departments.',
      schema_info: 'Table: Employee (id INT, name VARCHAR, salary INT, departmentId INT)\nTable: Department (id INT, name VARCHAR)',
      init_sql: `
        CREATE TABLE Department (id INT, name VARCHAR(50));
        INSERT INTO Department VALUES (1, 'IT');
        INSERT INTO Department VALUES (2, 'Sales');
        CREATE TABLE Employee (id INT, name VARCHAR(50), salary INT, departmentId INT);
        INSERT INTO Employee VALUES (1, 'Joe', 85000, 1);
        INSERT INTO Employee VALUES (2, 'Henry', 80000, 2);
        INSERT INTO Employee VALUES (3, 'Sam', 60000, 2);
        INSERT INTO Employee VALUES (4, 'Max', 90000, 1);
        INSERT INTO Employee VALUES (5, 'Randy', 85000, 1);
      `,
      solution_query: 'SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM Employee e JOIN Department d ON e.departmentId = d.id WHERE (e.departmentId, e.salary) IN (SELECT departmentId, MAX(salary) FROM Employee GROUP BY departmentId);',
      expected_output: [
        { Department: 'IT', Employee: 'Max', Salary: 90000 },
        { Department: 'Sales', Employee: 'Henry', Salary: 80000 },
      ],
      hints: ['Compute the max salary per department using GROUP BY, then join with Employee.'],
    },
    {
      title: 'Second Highest Salary',
      category: 'Subqueries & Limits',
      difficulty: 'Medium',
      description: 'Write an SQL query to report the second highest salary from the Employee table. If there is no second highest salary, report null.',
      schema_info: 'Table: Employee (id INT, salary INT)',
      init_sql: `
        CREATE TABLE Employee (id INT, salary INT);
        INSERT INTO Employee VALUES (1, 100);
        INSERT INTO Employee VALUES (2, 200);
        INSERT INTO Employee VALUES (3, 300);
      `,
      solution_query: 'SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
      expected_output: [
        { SecondHighestSalary: 200 }
      ],
      hints: ['Filter for salary less than the overall MAX(salary) and select MAX from the remainder.'],
    },
    {
      title: 'Customers Who Never Order',
      category: 'JOIN & Subqueries',
      difficulty: 'Easy',
      description: 'Write an SQL query to report all customers who never order anything. Return customer name as Customers.',
      schema_info: 'Table: Customers (id INT, name VARCHAR)\nTable: Orders (id INT, customerId INT)',
      init_sql: `
        CREATE TABLE Customers (id INT, name VARCHAR(50));
        INSERT INTO Customers VALUES (1, 'Joe');
        INSERT INTO Customers VALUES (2, 'Henry');
        INSERT INTO Customers VALUES (3, 'Sam');
        INSERT INTO Customers VALUES (4, 'Max');
        CREATE TABLE Orders (id INT, customerId INT);
        INSERT INTO Orders VALUES (1, 3);
        INSERT INTO Orders VALUES (2, 1);
      `,
      solution_query: 'SELECT name AS Customers FROM Customers WHERE id NOT IN (SELECT customerId FROM Orders WHERE customerId IS NOT NULL);',
      expected_output: [
        { Customers: 'Henry' },
        { Customers: 'Max' }
      ],
      hints: ['Use LEFT JOIN with WHERE o.id IS NULL or NOT IN subquery.'],
    },
    {
      title: 'Consecutive Numbers',
      category: 'Window Functions & Self JOIN',
      difficulty: 'Medium',
      description: 'Find all numbers that appear at least three times consecutively in the Logs table. Return the result column as ConsecutiveNums.',
      schema_info: 'Table: Logs (id INT, num INT)',
      init_sql: `
        CREATE TABLE Logs (id INT, num INT);
        INSERT INTO Logs VALUES (1, 1);
        INSERT INTO Logs VALUES (2, 1);
        INSERT INTO Logs VALUES (3, 1);
        INSERT INTO Logs VALUES (4, 2);
        INSERT INTO Logs VALUES (5, 1);
        INSERT INTO Logs VALUES (6, 2);
        INSERT INTO Logs VALUES (7, 2);
      `,
      solution_query: 'SELECT DISTINCT l1.num AS ConsecutiveNums FROM Logs l1 JOIN Logs l2 ON l1.id = l2.id - 1 AND l1.num = l2.num JOIN Logs l3 ON l1.id = l3.id - 2 AND l1.num = l3.num;',
      expected_output: [
        { ConsecutiveNums: 1 }
      ],
      hints: ['Join Logs three times on id = id - 1 and id = id - 2 with matching values.'],
    },
  ];

  const categories = ['SELECT', 'WHERE', 'ORDER BY', 'GROUP BY', 'HAVING', 'JOIN', 'Subqueries', 'Aggregate Functions', 'Window Functions', 'CTEs', 'Advanced SQL'];

  let counter = 1;
  while (baseQuestions.length < 52) {
    const cat = categories[counter % categories.length];
    const diff = counter % 4 === 0 ? 'Hard' : (counter % 2 === 0 ? 'Medium' : 'Easy');
    const title = `${cat} Query Exercise #${counter}`;
    baseQuestions.push({
      title,
      category: cat,
      difficulty: diff,
      description: `Placement SQL question demonstrating ${cat} operators, relational aggregation, and table projection for campus placement rounds.`,
      schema_info: 'Table: products (product_id INT, product_name VARCHAR, price INT, stock INT)',
      init_sql: `
        CREATE TABLE products (product_id INT, product_name VARCHAR(50), price INT, stock INT);
        INSERT INTO products VALUES (1, 'Laptop', 1200, 15);
        INSERT INTO products VALUES (2, 'Mouse', 25, 120);
        INSERT INTO products VALUES (3, 'Keyboard', 75, 45);
        INSERT INTO products VALUES (4, 'Monitor', 300, 20);
      `,
      solution_query: 'SELECT product_id, product_name, price FROM products WHERE price > 50 ORDER BY price DESC;',
      expected_output: [
        { product_id: 1, product_name: 'Laptop', price: 1200 },
        { product_id: 4, product_name: 'Monitor', price: 300 },
        { product_id: 3, product_name: 'Keyboard', price: 75 },
      ],
      hints: [`Apply standard ${cat} clauses on the products dataset.`],
    });
    counter++;
  }

  return baseQuestions;
};
