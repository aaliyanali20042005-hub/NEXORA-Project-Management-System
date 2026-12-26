# NEXORA Project Management System

Aaliyan Ali · Devixo Solutions · Task 04

## Abstract

NEXORA consolidates project records, work assignments, deadlines and progress in a shared workspace. The implementation uses React, Express and a persistent PostgreSQL data directory.

## Introduction and problem

Teams may maintain timelines, task lists and conversations in different places. Disconnected information makes it difficult to see ownership, deadlines and completed work. NEXORA provides a project-centered workspace with roles and related records.

## Objectives and scope

The application supports account registration, login, workspace membership, project and task management, milestone tracking, board and date views, reporting and a simulated checkout. It targets local university demonstration and evaluation.

## Requirements

Users can edit records according to their role and retrieve permitted workspace information. The interface supports desktop and mobile widths, validates inputs and reports failures. Persistent data and protected sessions remain on the server.

## Technology selection and architecture

React and Vite handle the interface. Express processes same-origin REST requests. PGlite runs PostgreSQL locally with a writable data directory. Parameterized SQL accesses accounts, membership, records and sessions. Zod validates request parameters and kind-specific payloads.

## Database and modules

Foreign keys connect users to workspaces, and workspace records reference parent records. Projects contain tasks, milestones and discussions. Sessions, invitation hashes, notifications and activity logs support access and collaboration. Details appear in DATABASE and API_DOCUMENTATION.

## Security and testing

Bcrypt protects password hashes. HttpOnly cookies carry expiring session identifiers. Role checks and workspace IDs protect record lookups. Integration and browser results are documented in TESTING.

## Deployment and future improvements

The production bundle runs locally with Express and persistent PGlite storage. Public deployment remains pending. Extensions include production email delivery, private projects, deeper Gantt interactions, detailed audit tooling and accessibility review.

## Conclusion

NEXORA demonstrates a database-backed project management workflow from account registration through task delivery and reporting. The feature checklist records the scope and remaining gaps.

