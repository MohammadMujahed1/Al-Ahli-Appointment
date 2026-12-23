# Design patterns

Three patterns are used, each because of a real problem in this system.

![Class diagram](diagrams/class-diagram.png)

## 1. Template Method (behavioral)

**Where:** `backend/src/services/requestActions/`: `RequestAction.js` (abstract class) with
`ConfirmAction.js`, `RejectAction.js` and `CancelAction.js`.

**Problem:** confirming, rejecting and cancelling a request have the same steps in the same order: find the
request, check its status, check the input, save. With three separate functions, one of them could forget a
step, for example the status check of BR-08.

**Solution:** `execute()` fixes the order once. A subclass fills in only what is different.

| Step | Confirm | Reject | Cancel |
| --- | --- | --- | --- |
| `allowedStatuses()` hook | Pending (default) | Pending (default) | Pending, Confirmed |
| `canAccess()` hook | everyone with the role | everyone with the role | only the owner |
| `checkInput()` hook | time inside clinic hours | reason is written | at least one day before |
| `buildChanges()` abstract | CONFIRMED + time | REJECTED + reason | CANCELLED |

**Why not Strategy?** Strategy replaces a whole algorithm at run time. Here the algorithm stays the same and
only some of its steps change, which is exactly what Template Method is for.

## 2. Repository

**Where:** `backend/src/repositories/`: `UserRepository.js`, `ClinicRepository.js`, `AppointmentRepository.js`.

**Problem:** if services contained Sequelize queries, business rules could not be tested without MySQL, and
changing a query would mean changing the rules file.

**Solution:** only repositories know Sequelize. Services receive a repository in their constructor
(Dependency Inversion), so unit tests pass `tests/helpers/FakeAppointmentRepository.js` instead.

**Why not call the models directly?** It is shorter, but every unit test would then need a database.

## 3. Singleton (creational)

**Where:** `backend/src/config/database.js`.

**Problem:** every `new Sequelize()` opens its own connection pool. One per repository would use up the
connections of MySQL.

**Solution:** `Database.getInstance()` creates the pool the first time and returns the same object afterwards.

**Why not a global variable?** `getInstance()` controls when the connection is created, and `new Database()`
throws an error, so nobody can create a second one by mistake.

## SOLID in this project

| Letter | Example |
| --- | --- |
| S | Controllers handle HTTP, services handle rules, repositories handle data. Registration and login are separate services. |
| O | A new action, such as "postpone", is a new subclass of `RequestAction`. The existing actions stay unchanged. |
| L | `FakeAppointmentRepository` can replace `AppointmentRepository`, and every action works where a `RequestAction` is expected. |
| I | `AppointmentQueryService` (reading) and `AppointmentService` (submitting) are separate, so each user gets only the methods it needs. |
| D | Services receive repositories through the constructor. The objects are created in the route files. |
