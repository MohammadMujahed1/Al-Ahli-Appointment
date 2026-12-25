# REST API endpoints

Base URL: `/api/v1`. Interactive documentation with examples: `/api/docs/` (Swagger UI).
A ready Postman collection with tests is in [`postman/`](postman/Al-Ahli-API.postman_collection.json).

Protected endpoints need the header `Authorization: Bearer <JWT>` (valid for 8 hours).

| # | Method | Path | Access | Requirement | Success |
| --- | --- | --- | --- | --- | --- |
| 1 | POST | `/auth/register` | Public | FR-01 | 201 |
| 2 | POST | `/auth/login` | Public | FR-02 | 200 |
| 3 | GET | `/auth/me` | Patient, Receptionist | FR-02 | 200 |
| 4 | GET | `/clinics?search=&day=` | Public | FR-04, FR-05 | 200 |
| 5 | GET | `/clinics/:clinicId` | Public | FR-04 | 200 |
| 6 | POST | `/appointments` | Patient | FR-06 | 201 |
| 7 | GET | `/appointments/mine` | Patient | FR-07 | 200 |
| 8 | GET | `/appointments/:requestNumber` | Patient (own), Receptionist | FR-08 | 200 |
| 9 | PATCH | `/appointments/:requestNumber/cancel` | Patient (own) | FR-09 | 200 |
| 10 | GET | `/admin/appointments?status=&clinicId=&date=&q=&page=` | Receptionist | FR-10 | 200 |
| 11 | PATCH | `/admin/appointments/:requestNumber/confirm` | Receptionist | FR-11 | 200 |
| 12 | PATCH | `/admin/appointments/:requestNumber/reject` | Receptionist | FR-12 | 200 |
| 13 | GET | `/admin/clinics` | Receptionist | FR-13 | 200 |
| 14 | POST | `/admin/clinics` | Receptionist | FR-13 | 201 |
| 15 | PUT | `/admin/clinics/:clinicId` | Receptionist | FR-13 | 200 |
| 16 | PATCH | `/admin/clinics/:clinicId/status` | Receptionist | FR-14 | 200 |
| 17 | DELETE | `/admin/clinics/:clinicId` | Receptionist | FR-13, BR-11 | 204 |

`GET /health` answers `{ "status": "ok" }`.

## Errors

Every error has the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some fields are not valid",
  "details": [ { "field": "phone", "message": "Mobile number must look like 05XXXXXXXX" } ] } }
```

| Status | Meaning | Codes |
| --- | --- | --- |
| 400 | Invalid input | `VALIDATION_ERROR`, `INVALID_JSON` |
| 401 | Not logged in | `UNAUTHENTICATED`, `INVALID_CREDENTIALS` |
| 403 | Wrong role | `FORBIDDEN` |
| 404 | Not found, or another patient's request | `NOT_FOUND` |
| 409 | A business rule was broken | `PHONE_TAKEN`, `CLINIC_INACTIVE`, `DATE_OUT_OF_RANGE`, `CLINIC_CLOSED_ON_DAY`, `DUPLICATE_REQUEST`, `PENDING_LIMIT`, `INVALID_STATUS`, `TOO_LATE_TO_CANCEL`, `TIME_OUTSIDE_HOURS`, `CLINIC_NAME_TAKEN`, `CLINIC_HAS_REQUESTS`, `ALREADY_EXISTS` |
| 429 | Too many attempts | `ACCOUNT_LOCKED`, `TOO_MANY_REQUESTS` |
| 500 | Unexpected error (details only in the server log) | `INTERNAL_ERROR` |
