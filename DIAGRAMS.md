# Software engineering diagrams

## System architecture
```mermaid
flowchart LR
  U[Browser] --> C[React UI]
  C --> API[Express REST API]
  API --> DB[(PGlite PostgreSQL)]
```

## Entity relationships
```mermaid
erDiagram
  USER ||--o{ MEMBERSHIP : joins
  WORKSPACE ||--o{ MEMBERSHIP : contains
  WORKSPACE ||--o{ RECORD : scopes
  RECORD o|--o{ RECORD : parent
  USER ||--o{ SESSION : authenticates
  USER ||--o{ NOTIFICATION : receives
  WORKSPACE ||--o{ ACTIVITY : logs
```

## Use cases
```mermaid
flowchart LR
  A[Workspace admin] --> I[Invite or remove members]
  A --> P[Manage projects]
  M[Project manager] --> P
  T[Team member] --> S[Update assigned task]
  V[Viewer] --> R[Read workspace records]
  X[Platform admin] --> U[Manage activation]
```

## Component model
```mermaid
classDiagram
  class Application
  class RecordList
  class RecordDialog
  class Form
  class ExpressApp
  class PostgreSQL
  Application --> RecordList
  Application --> RecordDialog
  RecordDialog --> Form
  Application --> ExpressApp
  ExpressApp --> PostgreSQL
```

## Activity
```mermaid
flowchart TD
  A[Submit task] --> B{Valid input and role?}
  B -->|Yes| C[Persist task]
  C --> D[Log activity and notify assignee]
  B -->|No| E[Return an error]
```

## Sequence
```mermaid
sequenceDiagram
  participant Browser
  participant Express
  participant PostgreSQL
  Browser->>Express: Register or sign in
  Express->>PostgreSQL: Store session hash
  Express-->>Browser: HttpOnly session cookie
  Browser->>Express: Request scoped records
  Express->>PostgreSQL: Check session, membership and records
  Express-->>Browser: Authorized JSON response
```

## Data flow level 0
```mermaid
flowchart LR
  U[Workspace user] -->|Credentials and requests| N((NEXORA))
  N -->|Records and status| U
  N <--> D[(Persistent data)]
```

## Data flow level 1
```mermaid
flowchart LR
  U[User] --> A[Authentication]
  U --> W[Workspace API]
  A <--> S[(Accounts and sessions)]
  W --> A
  W <--> R[(Workspace and records)]
  W --> N[(Activity and notifications)]
```

## Deployment
```mermaid
flowchart LR
  B[Local browser] --> E[Local Node process]
  E --> D[Static production build]
  E --> P[(Local PGlite data directory)]
```

