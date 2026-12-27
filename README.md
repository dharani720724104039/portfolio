# Dharani S. — Full Stack Developer Portfolio

A responsive, custom-coded portfolio built with HTML, CSS, JavaScript, Node.js, Express and MySQL.

## Features

- Responsive portfolio layout with your supplied profile photo.
- About, skills, projects, internships, education and certifications.
- Dedicated Security-minded Development and Testing & Quality sections.
- Working contact API that stores messages in MySQL.
- Server security headers with Helmet.
- Rate limiting on the contact endpoint.
- Server-side validation and parameterized SQL queries.
- Automated tests with Jest and Supertest.

## 1. Requirements

Install:
- Node.js 18 or newer
- MySQL 8 or compatible MySQL server
- A code editor such as VS Code

## 2. Set up the database

1. Start MySQL.
2. Open MySQL Workbench or your MySQL terminal.
3. Run the SQL in `database.sql`.
4. This creates the `dharani_portfolio` database and `contact_messages` table.

## 3. Configure the project

In the project folder, copy `.env.example` to `.env` and update your MySQL password:

```env
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=dharani_portfolio
```

Never upload `.env` to GitHub. It is excluded by `.gitignore`.

## 4. Install and run

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## 5. Run tests

```bash
npm test
```

The tests check contact field validation, email normalization, API health and rejection of invalid form submissions. A database connection is required to test successful message persistence manually.

## 6. Test the contact form

1. Open the portfolio in your browser.
2. Scroll to Contact.
3. Enter a valid name, email, subject and message.
4. Submit the form.
5. Check the `contact_messages` table in MySQL.

## 7. Deployment overview

This project serves the frontend and API from one Express application, so it can be deployed as one Node.js web service on a platform such as Render.

- Push the project to a GitHub repository.
- Create a managed MySQL database with a provider that supports external connections.
- Deploy the Node.js service using `npm install` as the build command and `npm start` as the start command.
- Add the database environment variables in the hosting dashboard.
- Use HTTPS and keep database credentials in environment variables.
- Verify `/api/health` and submit a test contact message after deployment.

Do not put database passwords in frontend JavaScript or public repository files.

## Security notes

- Helmet adds security-related HTTP headers.
- The contact API has a request-size limit and rate limit.
- Input is validated on the server.
- SQL values are passed as parameters, not concatenated into SQL strings.
- Errors shown to visitors do not expose database internals.
- This starter project does not implement user accounts or login because a personal portfolio does not need public authentication. If login is added later, use password hashing, secure sessions or tokens, authorization checks and CSRF protection where applicable.

## Personal details to verify before submission

Review your email, LinkedIn, GitHub, college, CGPA and project descriptions. Add exact project repository/demo links once available. The portfolio deliberately avoids inventing project metrics or claiming unverified security audits and QA experience.

## Admin API
Set SESSION_SECRET, run `npm run migrate`, then run `npm run create-admin` once with ADMIN_EMAIL and ADMIN_PASSWORD set.
Tests need a local database `portfolio_test` with user `t` / password `t`.
