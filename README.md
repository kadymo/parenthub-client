# ParentHub - Client

<p align="center">
  <img src="app/assets/ParentHub.svg" alt="ParentHub Logo" width="400">
</p>

## Technologies

- Framework: React Router 7 (Framework Mode)
- Language: TypeScript
- Styling: Tailwind CSS 4
- Build Tool: Vite 8
- API Communication: Decoupled HTTP Client (Fetch API implementation)
- Monitoring: Custom internal logging and observability layer

## Architecture

The project implements a Clean Architecture inspired approach, adapted for the React ecosystem and React Router 7 conventions.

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

### Step-by-Step Architecture Explanation

1.  **UI Layer (Presentation):**
    *   **View:** This is the entry point for the user. It consists of React components (pages) that define the layout and visual structure using JSX and Tailwind CSS.
    *   **Components & Layouts:** Reusable UI elements and structural shells that ensure visual consistency across the application.

2.  **Logic Layer (State & Behavior):**
    *   **Controller:** Logic is extracted from the View into custom hooks (Controllers). They manage local state, handle user interactions, and coordinate with Services. This separation keeps the View "dumb" and focused on rendering.
    *   **Context:** Used for global state management (like Authentication) that needs to be shared across multiple branches of the component tree.

3.  **Data & Infrastructure Layer (Communication):**
    *   **Services:** These contain the core business logic for specific features. They call the API services to fetch or persist data, ensuring that the Controller doesn't need to know the details of the network implementation.
    *   **API Base Service:** A shared layer that provides a common interface for all API-related operations, handling base URLs and common headers.
    *   **HTTP Client:** A decoupled implementation (currently using the Fetch API) that performs the actual network requests. This allows for easy swapping of the underlying library (e.g., to Axios) without affecting the rest of the app.
    *   **App Error Models:** Standardized error structures that allow the application to handle network or business errors consistently.
    *   **Observability / Logger:** A dedicated service to track application behavior, errors, and performance, providing insights into the app's health.

### Directory Structure Patterns

- Root Directory: `app/`
- Case Convention: `kebab-case` for all files and folders.
- Component Pattern: Each component resides in its own folder: `folder-name/folder-name.component.tsx`.
- Controller Pattern: Logic is extracted into hooks: `folder-name/folder-name.controller.ts`.
- Service Pattern: Business logic services: `folder-name/folder-name.service.ts`.

## Setup and Requirements

### Prerequisites

- Node.js: Version 20.0.0 or higher
- npm: Version 10.0.0 or higher
- Docker: Optional (for containerized deployment)

### Installation

1. Clone the repository
2. Switch to the correct Node.js version using NVM:
```bash
nvm use
```
3. Install dependencies:
```bash
npm install
```

### Environment Configuration

Create a `.env` file in the root directory:
```bash
cp .env.example .env
```
Ensure `VITE_API_URL` points to your backend instance.

### Development

Start the development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

### Static Analysis and Type Checking

To validate code integrity and TypeScript definitions:
```bash
npm run typecheck
```

## Production and Deployment

### Build

Create an optimized production build:
```bash
npm run build
```

### Docker

Build and run the application using Docker:
```bash
# Build the image
docker build -t parenthub-client .

# Run the container
docker run -p 3000:3000 parenthub-client
```

