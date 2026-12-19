# API Specification
## Incident Endpoints
- POST /api/incidents: Report a new disaster incident
- GET /api/incidents: List active incidents by severity
- PATCH /api/incidents/:id: Update incident resolution status
## Resource Endpoints
- GET /api/resources: Fetch available supplies and units
- POST /api/resources/allocate: Assign resources to incident
## AI Triage Endpoints
- POST /api/ai/triage: Generate priority score and action plan
- POST /api/ai/briefing: Summarize active disaster zones
