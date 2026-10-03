APNA CHEETA CAMP — CIVIC PORTAL V3

Run locally:
1. Install Node.js 18+.
2. Open terminal in this folder.
3. npm install
4. Set ADMIN_USER and ADMIN_PASSWORD environment variables for non-demo use.
5. npm start
6. Citizen: http://localhost:3000/citizen/
7. Admin:   http://localhost:3000/admin/

Render deployment:
- Build command: npm install
- Start command: npm start
- Environment: ADMIN_USER and ADMIN_PASSWORD
- The server uses process.env.PORT automatically.

Important production limitation:
The current project stores complaints and uploaded media on the server filesystem. This is suitable for the CEP prototype, but Render's ephemeral filesystem is not production-grade persistent storage. A real deployment should move complaint data to managed PostgreSQL and photos/audio to persistent object storage before relying on it for long-term civic records.

Survey source used in UI:
CEP community survey, n=527. Multiple responses were allowed; percentages do not total 100%. These are project survey findings, not official municipal statistics.
