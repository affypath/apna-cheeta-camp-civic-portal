
APNA CHEETA CAMP — CIVIC COMPLAINT PORTAL (FINAL LOCAL BUILD)
===============================================================

WHAT IS INCLUDED
----------------
1. Mobile-first Citizen Portal
   - Report a problem
   - Category selection
   - Camera/photo upload
   - GPS capture with browser permission
   - Text description
   - Voice note recording + server upload
   - Optional phone
   - Complaint ID
   - Complaint tracking
   - Estimated resolution time
   - Help/emergency section
   - Community Insights

2. Nagar Sevak Admin Portal
   - Separate login
   - Complaint counters
   - Search/filter
   - Complaint detail
   - Photo/audio evidence
   - GPS coordinates
   - Open location on OpenStreetMap
   - Map with complaint pins
   - Pending / In Progress / Resolved
   - Shared database on the same server

3. Backend
   - Node.js + Express
   - SQLite database
   - Server-side uploads
   - Complaint API
   - Admin API

RUN ON LAPTOP
--------------
Install Node.js LTS first.

Open this folder in Terminal/CMD:

    npm install
    npm start

Then open:

Citizen:
    http://localhost:3000/citizen/

Admin:
    http://localhost:3000/admin/

DEFAULT TEST LOGIN
------------------
Username: admin
Password: admin123

For a real deployment, set:
    ADMIN_USER=...
    ADMIN_PASSWORD=...
    PORT=3000

IMPORTANT REAL-WORLD DEPLOYMENT NOTES
-------------------------------------
This package is a complete working local/server prototype, but it is not yet a public production deployment.

For real public use:
- deploy the Node server to a HTTPS host
- use a managed PostgreSQL/Supabase database instead of local SQLite
- use object storage for photos/audio
- hash passwords with Argon2/bcrypt
- add real admin authentication/session management
- add rate limiting and file scanning
- add role-based access
- add privacy/retention policy
- add verified Nagar Sevak/office helpline number
- configure backups
- restrict admin endpoints
- add audit logs
- add consent/privacy text for GPS, photo and audio
- never publish real admin credentials

The local build deliberately does NOT invent a Nagar Sevak phone number.
Emergency number 112 is shown as a general emergency service link.

CEP DATA NOTE
-------------
The Citizen portal contains a short Community Insights statement based on the
existing 527-response CEP survey. It is framed as survey perception, not as
official municipal statistics or proof of every local condition.

NEXT PRODUCTION STEP
--------------------
If you provide a cloud database project (for example Supabase) and its
connection/public configuration, this same UI can be connected to a real
internet-accessible shared database so a resident's phone and the Nagar
Sevak's computer see the same complaints from anywhere.

NODE 24 COMPATIBILITY FIX (v2.1)
- Removed better-sqlite3 native dependency so Visual Studio C++ build tools are not required.
- Complaints are stored locally in data/civic-data.json; uploaded photo/audio files remain in data/uploads/.
- Works with the existing citizen/admin UI and API routes.

V2.5 fixes:
- Admin map ignores missing/null GPS coordinates instead of treating them as 0,0.
- Admin map defaults to the Cheeta Camp–Trombay area and fits valid complaint markers.
- Citizen GPS and microphone buttons show clear secure-context/permission messages.
- Voice note now has record, stop, preview, and audio-upload fallback.
IMPORTANT: Mobile browsers normally require HTTPS for microphone and geolocation when the site is opened from a LAN IP such as http://192.168.x.x. Localhost on the laptop is a special exception. Deploy behind HTTPS for full phone permissions.
- No unverified local Nagar Sevak helpline was invented; 112 remains the emergency number and the local office number remains marked for verification.
