# Understanding NGINX in This Project

NGINX acts as the **Reverse Proxy** and **Traffic Controller** for your Job Automation microservices.

## Architecture Diagram

```mermaid
graph LR
    User[User / Browser] -- Port 80 --> NGINX
    NGINX -- / --> Frontend[Next.js :3000]
    NGINX -- /api --> Backend[Express :4000]
```

## Core Functions

### 1. Single Entry Point
Instead of accessing services on different ports (e.g., `localhost:3000` for frontend, `localhost:4000` for backend), NGINX exposes a single entry point (usually **Port 80**).
- **Benefit**: Cleaner URLs, easier to secure, mimics production environments.

### 2. Path-Based Routing
NGINX inspects the URL path of every incoming request:
- **`location /`**: Routes traffic to the **Frontend** container.
- **`location /api`**: Routes traffic to the **Backend** container.

### 3. Internal Networking
In `docker-compose.yml`, the `frontend` and `backend` services do **not** expose ports to the host machine (in production mode). They are hidden inside the Docker network.
- **Security**: Only NGINX is accessible from the outside. Direct access to the backend API is blocked, forcing all traffic through the controlled NGINX entry point.

### 4. Future-Proofing (SSL)
NGINX makes it easy to add HTTPS. You only need to configure SSL certificates in one place (NGINX), rather than configuring them separately for Next.js and Express.

## How to Verify
When running `make prod` or `make dev` (with NGINX enabled):
1. Open `http://localhost/` -> You should see the Frontend.
2. Open `http://localhost/api/health` -> You should see the Backend response.
