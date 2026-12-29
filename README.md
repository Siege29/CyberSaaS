# CyberSaaS

A security scanning web app for small businesses. Users sign up, add a target, run a live Nmap scan and read the results on a simple dashboard, with no command line needed.

I built this as my final-year project for BSc (Hons) Cyber Security at De Montfort University (2025 to 2026).

![Dashboard showing a completed scan with five findings](docs/scan-results.jpg)

## Why I built it

Small businesses are regular targets for attacks, but professional scanning tools are often expensive and hard to use. CyberSaaS puts a proven open-source scanner, Nmap, behind an interface that a non-technical person can use.

## Features

- Account registration and login
- Live Nmap scans of ports 1 to 1024
- Scan history and results showing port, service and severity
- Separate data for each user
- Scans limited to `localhost` and `127.0.0.1`, in line with the Computer Misuse Act 1990

## Security design

| Risk | How it is handled |
|---|---|
| Stolen passwords | Hashed with bcrypt, never stored in plain text |
| Unauthorised access | JWT required on every targets and scans endpoint |
| Users seeing each other's data | Queries filtered by the logged-in user's ID |
| SQL injection | Parameterised queries through SQLAlchemy |
| Scanning systems without permission | Targets checked against an allowlist; anything else returns HTTP 403 |

## Built with

- **Backend:** Python, Flask, SQLAlchemy, SQLite, python-nmap
- **Frontend:** React, React Router, Axios

## Run it locally

You need Python 3, Node.js and [Nmap](https://nmap.org/download.html). Nmap must be on your system PATH.

**1. Backend** (Windows PowerShell)

```powershell
cd backend
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

On macOS or Linux, use `source venv/bin/activate` and `cp .env.example .env` instead.

Open `.env` and replace both keys with long random values. Run this once for each key:

```
python -c "import secrets; print(secrets.token_hex(32))"
```

Then start the server, which creates an empty database the first time it runs:

```
python run.py
```

**2. Frontend** (in a second terminal)

```
cd frontend
npm install
npm start
```

Open http://localhost:3000.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/targets/` | List your targets |
| POST | `/api/targets/` | Add a target |
| DELETE | `/api/targets/<id>` | Delete a target |
| GET | `/api/scans/` | List your scans |
| POST | `/api/scans/` | Run a scan |
| GET | `/api/scans/<id>` | View one scan's results |

## Testing

I ran 15 manual test cases covering features, security and performance. 14 passed. The one failure was missing HTTP security headers.

## Known limitations

This is a student project for local use and is not ready for production.

- HTTP security headers are not set
- Severity is based only on port number, so almost every finding is rated High
- A target that has already been scanned cannot be deleted
- The JWT is kept in `localStorage`, which would be exposed by a cross-site scripting flaw
- Flask runs in debug mode and accepts requests from any origin
- There are no automated tests yet

## Next steps

- Add security headers
- Base severity on known vulnerabilities (CVE and CVSS data)
- Add automated tests with pytest and Playwright
- Add web application scanning with OWASP ZAP
