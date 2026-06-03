# ParentHub - Client

<p align="center">
  <img src="app/assets/ParentHub.svg" alt="ParentHub Logo" width="400">
</p>



## Project Overview

The ParentHub Client is a modern web application built with **React Router 7**, designed to provide an interactive and accessible experience for users. It features 3D visualizations, multi-language support, and a robust architecture.

## Software Requirements (Prerequisites)

To develop or run this project locally, ensure you have the following installed:

- **Node.js:** Version `24.12.0` (specified in `.nvmrc`). We recommend using [nvm](https://github.com/nvm-sh/nvm) to manage versions.
- **npm:** Version `10.0.0` or higher.
- **Git:** For version control and managing submodules (if applicable).
- **Docker:** Optional, for running the application in a containerized environment.


## Technologies

- **Framework:** React Router 7 (Framework Mode)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 & Radix UI (Headless components)
- **3D Rendering:** Three.js via React Three Fiber & Drei
- **Internationalization:** i18next (English & Portuguese)
- **Authentication:** Auth0 Integration
- **Build Tool:** Vite 8
- **API Communication:** Decoupled HTTP Client (Fetch API)
- **Monitoring:** Custom internal logging layer

## Architecture

The project follows a **Clean Architecture** approach, ensuring that the UI is decoupled from the business logic and infrastructure.

### Architectural Diagram (PlantUML)

```plantuml
@startuml
package "UI Layer" {
    [View / JSX / Tailwind] as View
    [Common Components] as Components
    [Layouts] as Layouts
}

package "Logic Layer" {
    [Controller / Custom Hooks] as Controller
    [React Context / Global State] as Context
}

package "Data & Infrastructure Layer" {
    [Feature Services] as Service
    [API Base Service] as API
    [HTTP Client Implementation] as HTTP
    [App Error Models] as Errors
    [Observability / Logger] as Logging
}

View --> Controller
View --> Components
View --> Layouts
Controller --> Service
Service --> API
API --> HTTP
API --> Errors
HTTP --> Logging
Context --> View
@enduml
```

### Layer Breakdown

1.  **UI Layer (Presentation):**
    - **View:** React pages (`app/pages/`) that render the UI. They are "thin" and rely on Controllers for logic.
    - **Common Components:** Reusable UI elements (`app/components/common/`).
    - **Layouts:** Structural templates (`app/layouts/`) for consistent page shells.

2.  **Logic Layer (State & Behavior):**
    - **Controller:** Custom hooks (`*.controller.ts`) that encapsulate page-specific logic, state management, and side effects.
    - **Context:** React Context API (`app/context/`) for global state like authentication.

3.  **Data & Infrastructure Layer (Communication):**
    - **Services:** Feature-specific logic (`app/features/*/services/`) that interacts with the API.
    - **API Base Service:** Shared logic for API calls (`app/services/api/`).
    - **HTTP Client:** Decoupled network layer (`app/services/http/`).
    - **Monitoring:** Logging and observability utilities (`app/services/monitoring/`).

## Setup and Installation

### 1. Clone and Navigate

```bash
git clone https://github.com/mrpunkdasilva/ds4.git
cd ds4/client
```

### 2. Environment Setup

```bash
nvm use
npm install
```

### 3. Environment Variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

## Quality & Testing

### Static Analysis

```bash
npm run typecheck  # Type safety
npm run lint       # Code style
npm run format     # Code formatting
```

### Testing Suite

- **Unit & Component:** Jest & React Testing Library.
- **E2E:** Cypress.

```bash
# Run Jest tests
npm run test

# Open Cypress
npm run cy:open
```

## Internationalization (i18n)

Support for English (`en`) and Portuguese (`pt`) is implemented using `i18next`. Translation files are located in `app/utils/i18n/locales/`.

## Deployment

### Production Build

```bash
npm run build
```

### Docker Deployment

```bash
docker build -t parenthub-client .
docker run -p 3000:3000 parenthub-client
```
