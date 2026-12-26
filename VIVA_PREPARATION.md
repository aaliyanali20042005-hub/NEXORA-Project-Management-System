# Viva preparation

## Two-minute introduction

NEXORA is a project management application for planning work, assigning tasks and tracking deadlines. React renders the interface. Express authorizes actions and queries PostgreSQL through PGlite. In this demonstration I will create a workspace, organize a project, move a task and show how reports reflect the data.

## Five-minute demonstration

1. Sign in and create a workspace and project.
2. Add and assign a task, then move it on the board.
3. Open the calendar, start and stop a timer, and view a report.
4. Demonstrate a workspace invitation and simulated checkout.
5. Explain session checks in `server/app.js` and database relations in `database/migrations/001.sql`.

## Questions and answers

### 1. What is NEXORA?

**English** A workspace for projects, tasks and team reporting.

**Roman Urdu** Projects, tasks aur team reports ke liye workspace.

### 2. Why React?

**English** Components share UI behavior across views.

**Roman Urdu** Components se UI dobara istemal hoti hai.

### 3. What is Vite?

**English** It serves development files and builds browser assets.

**Roman Urdu** Yeh development server aur browser build banata hai.

### 4. What is a frontend?

**English** It is the part that a visitor sees and uses.

**Roman Urdu** Yeh hissa user dekhta aur use karta hai.

### 5. What is a backend?

**English** It processes requests and enforces data rules.

**Roman Urdu** Yeh requests aur data rules handle karta hai.

### 6. What is an API?

**English** It defines how the browser requests server operations.

**Roman Urdu** Yeh browser aur server ke darmiyan interface hai.

### 7. What is CRUD?

**English** Create, read, update and delete.

**Roman Urdu** Record banana, dekhna, badalna aur hatana.

### 8. What is Express?

**English** A Node framework for HTTP routing and middleware.

**Roman Urdu** Node par routes aur middleware ka framework.

### 9. What is PGlite?

**English** A PostgreSQL build that runs in the application process.

**Roman Urdu** PostgreSQL ka build jo app process mein chalta hai.

### 10. Is the database persistent?

**English** Yes, the local data directory survives restarts.

**Roman Urdu** Haan, local data folder restart ke baad rehta hai.

### 11. Why UUIDs?

**English** They provide unique identifiers across tables.

**Roman Urdu** Yeh tables mein unique ID dete hain.

### 12. What is a primary key?

**English** A unique identifier for a row.

**Roman Urdu** Row ki unique pehchan.

### 13. What is a foreign key?

**English** A constraint that references a related record.

**Roman Urdu** Yeh doosre record se relation enforce karta hai.

### 14. What is JSONB?

**English** PostgreSQL's structured JSON storage type.

**Roman Urdu** PostgreSQL mein structured JSON storage.

### 15. Why a migration?

**English** It defines the database schema reproducibly.

**Roman Urdu** Yeh database structure dobara bana sakti hai.

### 16. What does an index do?

**English** It helps find records without scanning every row.

**Roman Urdu** Har row scan kiye baghair record dhoondne mein madad.

### 17. What is authentication?

**English** It identifies the person signing in.

**Roman Urdu** Yeh user ki pehchan verify karti hai.

### 18. What is authorization?

**English** It determines what an authenticated user can do.

**Roman Urdu** Yeh tay karti hai user kya kar sakta hai.

### 19. How are passwords protected?

**English** The server stores bcrypt hashes.

**Roman Urdu** Server bcrypt hashes store karta hai.

### 20. Where is a session stored?

**English** The browser holds a cookie and the database holds its hash.

**Roman Urdu** Browser mein cookie aur database mein uska hash hota hai.

### 21. What is HttpOnly?

**English** Page scripts cannot read the session cookie.

**Roman Urdu** Page scripts session cookie nahi parh sakti.

### 22. What happens at logout?

**English** The active session is revoked.

**Roman Urdu** Active session revoke ho jata hai.

### 23. What does SameSite do?

**English** It limits cross-site sending of the cookie.

**Roman Urdu** Yeh cross-site cookie sending ko limit karta hai.

### 24. Why validate Origin?

**English** It helps reject unwanted cross-site mutations.

**Roman Urdu** Yeh cross-site data changes reject karne mein madad karta hai.

### 25. What is Zod?

**English** It validates inputs against declared schemas.

**Roman Urdu** Yeh input ko schema ke mutabiq validate karta hai.

### 26. How is SQL injection prevented?

**English** Queries bind values as parameters.

**Roman Urdu** Values query parameters mein bind hoti hain.

### 27. What is workspace isolation?

**English** A user can only access workspaces they belong to.

**Roman Urdu** User sirf apne workspaces access kar sakta hai.

### 28. What can a viewer do?

**English** Read the workspace records allowed to them.

**Roman Urdu** Allowed workspace records dekh sakta hai.

### 29. What can an admin do?

**English** Manage workspace members, roles and projects.

**Roman Urdu** Workspace members, roles aur projects manage karta hai.

### 30. Can registration grant platform admin?

**English** Platform admin is assigned through a local seed command.

**Roman Urdu** Platform admin local seed command se banta hai.

### 31. How does an invitation work?

**English** An email-bound code expires and is consumed on acceptance.

**Roman Urdu** Email se linked code expire hota aur use ke baad khatam hota hai.

### 32. How does a board move work?

**English** The API persists the new task status and position.

**Roman Urdu** API task ka naya status aur position save karti hai.

### 33. How is progress calculated?

**English** Completed tasks are divided by all active tasks.

**Roman Urdu** Completed tasks ko tamam active tasks par divide karte hain.

### 34. How is an overdue task detected?

**English** Its due date has passed and its status is unfinished.

**Roman Urdu** Due date guzar chuki ho aur task complete na ho.

### 35. How does pagination work?

**English** The API returns a limited slice and a total count.

**Roman Urdu** API limited records aur total count deti hai.

### 36. How does search work?

**English** Debounced text requests search scoped record fields.

**Roman Urdu** Debounced search workspace record fields mein dhoondti hai.

### 37. What does soft deletion do?

**English** It moves the record to Trash and allows restore.

**Roman Urdu** Record Trash mein jata hai aur restore ho sakta hai.

### 38. How is a file protected?

**English** The download endpoint checks membership and parent visibility.

**Roman Urdu** Download route membership aur parent access check karta hai.

### 39. What is the upload size limit?

**English** Project and task attachments are limited to 2 MB.

**Roman Urdu** Project aur task attachments ki limit 2 MB hai.

### 40. How does image uploading work?

**English** The browser encodes raster images and the API validates them.

**Roman Urdu** Browser image encode karta aur API validation karti hai.

### 41. How is a timer persisted?

**English** The start time and accrued minutes are stored in PostgreSQL.

**Roman Urdu** Start time aur logged minutes PostgreSQL mein save hote hain.

### 42. How is timer overlap prevented?

**English** A partial unique index permits one running timer per user.

**Roman Urdu** Partial unique index har user ka aik running timer rakhta hai.

### 43. What does demo billing store?

**English** A plan, generated reference, amount and simulated result.

**Roman Urdu** Plan, reference, amount aur simulated result store hota hai.

### 44. Does mock payment charge money?

**English** It simulates outcomes without collecting payment details.

**Roman Urdu** Yeh payment details liye baghair result simulate karta hai.

### 45. How are reports exported?

**English** Filtered records generate CSV or a printable view.

**Roman Urdu** Filtered records CSV ya print view banate hain.

### 46. How do notifications arrive?

**English** The browser refreshes workspace data about every 20 seconds.

**Roman Urdu** Browser takreeban har 20 seconds data refresh karta hai.

### 47. How does local recovery work?

**English** An operator issues a short-lived, one-use code.

**Roman Urdu** Operator short-lived aur aik dafa use hone wala code deta hai.

### 48. What tests were executed?

**English** API integration, production build, lint and Edge browser checks.

**Roman Urdu** API integration, production build, lint aur Edge checks run huay.

### 49. How do you run the app?

**English** Install npm dependencies and run npm run dev.

**Roman Urdu** Dependencies install karke npm run dev chalayein.

### 50. What is the deployment status?

**English** The production bundle runs locally. Public hosting is pending.

**Roman Urdu** Production build local chalti hai. Public hosting pending hai.
