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

```mermaid
graph TD
    subgraph "UI Layer"
        View[View / JSX / Tailwind]
        Components[Common Components]
        Layouts[Layouts]
    end

    subgraph "Logic Layer"
        Controller[Controller / Custom Hooks]
        Context[React Context / Global State]
    end

    subgraph "Data & Infrastructure Layer"
        Service[Feature Services]
        API[API Base Service]
        HTTP[HTTP Client Implementation]
        Errors[App Error Models]
        Logging[Observability / Logger]
    end

    View --> Controller
    View --> Components
    View --> Layouts
    Controller --> Service
    Service --> API
    API --> HTTP
    API --> Errors
    HTTP --> Logging
    Context --> View
```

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
2. Install dependencies:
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

## Internal Documentation

For detailed information about architectural layers, patterns, and best practices, refer to the `ARCHITECTURE.md` file.

