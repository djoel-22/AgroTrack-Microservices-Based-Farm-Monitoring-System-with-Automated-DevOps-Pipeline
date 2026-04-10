# 🌾 AgroTrack – Microservices-Based Farm Monitoring System

> A complete, production-ready DevOps project demonstrating microservices architecture, containerization, orchestration, CI/CD, Infrastructure as Code, and configuration management — all in an agriculture-themed monitoring system.

---

## 📋 Table of Contents

1. [Project Overview](#-project-overview)
2. [Architecture](#-architecture)
3. [Technology Stack](#️-technology-stack)
4. [Project Structure](#-project-structure)
5. [Quick Start (Local with Docker Compose)](#-quick-start-local-with-docker-compose)
6. [Running Services Individually](#-running-services-individually)
7. [API Reference](#-api-reference)
8. [CI/CD Pipeline (GitHub Actions)](#-cicd-pipeline-github-actions)
9. [Infrastructure Provisioning (Terraform)](#️-infrastructure-provisioning-terraform)
10. [Configuration Management (Ansible)](#️-configuration-management-ansible)
11. [Kubernetes Deployment](#️-kubernetes-deployment)
12. [Environment Variables](#-environment-variables)
13. [Monitoring & Health Checks](#-monitoring--health-checks)
14. [Security](#-security)

---

## 🎯 Project Overview

AgroTrack is a farm monitoring system built on **microservices architecture** that demonstrates a complete DevOps lifecycle:

| Feature | Technology |
|---|---|
| User Authentication | JWT-based login/register |
| Crop Management | Full CRUD for crop inventory |
| Sensor Monitoring | Soil moisture + temperature tracking |
| Smart Alerts | Auto-triggered when thresholds breached |
| Dashboard UI | React with dark farm theme |
| Containerization | Docker + Docker Compose |
| Orchestration | Kubernetes (k3s) |
| CI/CD | GitHub Actions |
| IaC | Terraform (AWS) |
| Config Management | Ansible |

---

## 🧱 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        React Frontend (:3000)                    │
│                   Farm Dashboard / Login UI                      │
└──────┬──────────────┬──────────────┬──────────────┬─────────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐
│  User    │  │  Crop    │  │  Sensor  │  │  Notification    │
│ Service  │  │ Service  │  │ Service  │  │    Service       │
│  :3001   │  │  :3002   │  │  :3003   │  │     :3004        │
└────┬─────┘  └────┬─────┘  └────┬─────┘  └────────┬─────────┘
     │              │              │                 │
     └──────────────┴──────────────┴─────────────────┘
                           │
                    ┌──────▼──────┐
                    │   MongoDB   │
                    │  :27017     │
                    │ (4 DBs)     │
                    └─────────────┘
```

Each service is **fully independent**:
- Runs in its own Docker container
- Has its own database
- Communicates via REST APIs
- Has `/health` endpoint for probes

---

## ⚙️ Technology Stack

- **Frontend**: React 18, Axios, custom CSS
- **Backend**: Node.js 18, Express.js
- **Database**: MongoDB 6.0 (Mongoose ODM)
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **Containerization**: Docker (Alpine-based images)
- **Orchestration**: Kubernetes (k3s)
- **CI/CD**: GitHub Actions
- **IaC**: Terraform (AWS EC2)
- **Config Management**: Ansible

---

## 📁 Project Structure

```
agrotrack/
├── frontend/                       # React Dashboard
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js                  # Root component
│   │   ├── api.js                  # Axios clients per service
│   │   ├── index.css               # Global dark theme styles
│   │   └── components/
│   │       ├── LoginPage.js        # Auth UI
│   │       ├── Dashboard.js        # Main dashboard + navbar
│   │       ├── CropsPanel.js       # Crop CRUD
│   │       ├── SensorsPanel.js     # Sensor data + simulation
│   │       ├── AlertsPanel.js      # Alerts management
│   │       └── Toast.js            # Toast notifications
│   ├── Dockerfile                  # Multi-stage build + Nginx
│   ├── nginx.conf                  # SPA routing config
│   └── package.json
│
├── services/
│   ├── user-service/               # JWT Auth (port 3001)
│   │   ├── index.js
│   │   ├── models/User.js
│   │   ├── routes/auth.js
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── crop-service/               # Crop CRUD (port 3002)
│   │   ├── index.js
│   │   ├── models/Crop.js
│   │   ├── routes/crops.js
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── sensor-service/             # Sensor data (port 3003)
│   │   ├── index.js
│   │   ├── models/SensorReading.js
│   │   ├── routes/sensors.js
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── notification-service/       # Alerts (port 3004)
│       ├── index.js
│       ├── models/Notification.js
│       ├── routes/notifications.js
│       ├── Dockerfile
│       └── package.json
│
├── docker/
│   └── docker-compose.yml          # Local development orchestration
│
├── k8s/                            # Kubernetes manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml                # Update before applying!
│   ├── mongo.yaml
│   ├── user-service.yaml
│   ├── crop-service.yaml
│   ├── sensor-service.yaml
│   ├── notification-service.yaml
│   └── frontend.yaml
│
├── terraform/                      # AWS infrastructure
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
│
├── ansible/                        # Configuration management
│   ├── inventory.ini
│   ├── playbook.yml
│   └── roles/
│       ├── docker/tasks/main.yml
│       ├── k3s/tasks/main.yml
│       └── kubectl_config/tasks/main.yml
│
├── .github/workflows/
│   └── ci-cd.yml                   # GitHub Actions pipeline
│
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (Local with Docker Compose)

### Prerequisites
- [Docker Desktop](https://docs.docker.com/get-docker/) installed and running
- Git

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/agrotrack.git
cd agrotrack

# 2. Start all services with Docker Compose
cd docker
docker-compose up --build

# This starts:
#   MongoDB         → localhost:27017
#   User Service    → localhost:3001
#   Crop Service    → localhost:3002
#   Sensor Service  → localhost:3003
#   Notification    → localhost:3004
#   Frontend        → localhost:3000
```

### 3. Access the Application

Open your browser: **http://localhost:3000**

1. **Register** a new account (any email + password ≥ 6 chars)
2. **Add crops** via the Crops tab
3. **Add sensor readings** or click "🎲 Simulate Data" to generate random data
4. **View alerts** – any reading with moisture < 30% triggers an alert
5. **Resolve alerts** from the Alerts tab

---

## 🔧 Running Services Individually

For development, run each service separately:

```bash
# Install dependencies for all services at once
for service in user-service crop-service sensor-service notification-service; do
  cd services/$service && npm install && cd ../..
done

# Copy .env files
cp services/user-service/.env.example services/user-service/.env
cp services/crop-service/.env.example services/crop-service/.env
cp services/sensor-service/.env.example services/sensor-service/.env
cp services/notification-service/.env.example services/notification-service/.env

# Start MongoDB (requires Docker or local MongoDB)
docker run -d -p 27017:27017 --name agrotrack-mongo mongo:6.0

# Start each service (in separate terminals)
cd services/user-service && npm run dev
cd services/crop-service && npm run dev
cd services/sensor-service && npm run dev
cd services/notification-service && npm run dev

# Start frontend
cd frontend && npm install && npm start
```

---

## 📡 API Reference

### User Service (Port 3001)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login, returns JWT | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/health` | Health check | No |

**Login Request:**
```json
{ "email": "farmer@example.com", "password": "mypassword" }
```

**Login Response:**
```json
{ "token": "eyJ...", "user": { "id": "...", "username": "...", "email": "..." } }
```

---

### Crop Service (Port 3002)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/crops` | List all crops |
| GET | `/api/crops/:id` | Get single crop |
| POST | `/api/crops` | Add new crop |
| PUT | `/api/crops/:id` | Update crop |
| DELETE | `/api/crops/:id` | Delete crop |
| GET | `/health` | Health check |

**Add Crop Request:**
```json
{
  "crop_name": "Wheat",
  "type": "Grain",
  "field_location": "Field A",
  "growth_stage": "Vegetative",
  "notes": "Winter wheat variety"
}
```

---

### Sensor Service (Port 3003)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/sensors` | Get all readings (last 100) |
| GET | `/api/sensors/latest` | Get latest 10 readings |
| POST | `/api/sensors` | Add manual reading |
| POST | `/api/sensors/generate` | Generate random readings |
| DELETE | `/api/sensors/:id` | Delete reading |
| GET | `/health` | Health check |

**Add Reading Request:**
```json
{
  "crop_name": "Wheat",
  "field_location": "Field A",
  "soil_moisture": 25,
  "temperature": 28.5,
  "humidity": 60
}
```

**Generate Simulated Data:**
```json
{ "count": 5 }
```

---

### Notification Service (Port 3004)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Get all notifications |
| GET | `/api/notifications?resolved=false` | Active alerts only |
| POST | `/api/notifications/check` | Evaluate sensor reading |
| POST | `/api/notifications` | Create manual notification |
| PATCH | `/api/notifications/:id/resolve` | Mark as resolved |
| DELETE | `/api/notifications/:id` | Delete notification |
| GET | `/health` | Health check |

**Check Reading (Alert Thresholds):**
- Soil Moisture < 30% → Warning/Critical alert
- Temperature > 40°C → High temp warning
- Temperature < 5°C → Frost risk (critical)

```json
{
  "soil_moisture": 20,
  "temperature": 35,
  "field_location": "Field A",
  "crop_name": "Wheat"
}
```

---

## 🔁 CI/CD Pipeline (GitHub Actions)

### Required GitHub Secrets

Go to: `GitHub Repo → Settings → Secrets and Variables → Actions`

| Secret | Description |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token (not password) |
| `KUBECONFIG_BASE64` | Base64-encoded kubeconfig file |

**Generate the kubeconfig secret:**
```bash
cat ~/.kube/config | base64 -w 0
# Copy the output and save as KUBECONFIG_BASE64 secret
```

### Pipeline Stages

```
Push to main
     │
     ▼
┌─────────────┐
│  🧪 Test    │  Runs npm test for all 4 services (in parallel)
└──────┬──────┘
       │ on success
       ▼
┌─────────────────┐
│ 🐳 Build&Push   │  Builds Docker images, pushes to Docker Hub
│ (5 images)      │  Tags: :latest and :<git-sha>
└──────┬──────────┘
       │ on success
       ▼
┌─────────────┐
│ ☸️ Deploy   │  Applies K8s manifests to your cluster
│             │  Waits for rollout to complete
└─────────────┘
```

### Triggering the Pipeline

```bash
git add .
git commit -m "feat: add new crop types"
git push origin main
# Pipeline automatically triggers on GitHub
```

---

## 🏗️ Infrastructure Provisioning (Terraform)

### Prerequisites
- [Terraform](https://developer.hashicorp.com/terraform/install) ≥ 1.0
- AWS account with programmatic access
- An existing EC2 Key Pair

### Setup

```bash
cd terraform

# Configure AWS credentials (pick one method):
# Option A: Environment variables
export AWS_ACCESS_KEY_ID="your-access-key"
export AWS_SECRET_ACCESS_KEY="your-secret-key"
export AWS_DEFAULT_REGION="ap-south-1"

# Option B: AWS CLI
aws configure

# Initialize Terraform
terraform init

# Preview changes
terraform plan -var="key_pair_name=my-aws-keypair"

# Apply (creates EC2 + Security Group + Elastic IP)
terraform apply -var="key_pair_name=my-aws-keypair"
```

### Outputs

After `terraform apply`, you'll see:

```
server_public_ip    = "13.x.x.x"
ssh_command         = "ssh -i ~/.ssh/my-key.pem ubuntu@13.x.x.x"
agrotrack_frontend_url = "http://13.x.x.x:30000"
service_urls = {
  crop_service         = "http://13.x.x.x:30002"
  frontend             = "http://13.x.x.x:30000"
  ...
}
```

### Destroy Infrastructure

```bash
terraform destroy -var="key_pair_name=my-aws-keypair"
```

---

## ⚙️ Configuration Management (Ansible)

### Prerequisites
- Ansible installed: `pip install ansible`
- SSH access to the server (from Terraform output)

### Setup

```bash
cd ansible

# Update inventory.ini with your server IP
nano inventory.ini
# Change: ansible_host=YOUR_SERVER_IP

# Test connection
ansible all -i inventory.ini -m ping

# Run full setup (installs Docker + k3s)
ansible-playbook -i inventory.ini playbook.yml

# Run only Docker setup
ansible-playbook -i inventory.ini playbook.yml --tags docker

# Run only k3s setup
ansible-playbook -i inventory.ini playbook.yml --tags k3s
```

---

## ☸️ Kubernetes Deployment

### Local (Minikube)

```bash
# Start Minikube
minikube start --memory=4096 --cpus=2

# Point Docker to Minikube's registry
eval $(minikube docker-env)

# Build images locally
docker build -t your-dockerhub/agrotrack-user-service:latest ./services/user-service
docker build -t your-dockerhub/agrotrack-crop-service:latest ./services/crop-service
docker build -t your-dockerhub/agrotrack-sensor-service:latest ./services/sensor-service
docker build -t your-dockerhub/agrotrack-notification-service:latest ./services/notification-service
docker build -t your-dockerhub/agrotrack-frontend:latest ./frontend

# Update k8s YAML files with your Docker Hub username
sed -i 's/DOCKERHUB_USERNAME/your-dockerhub-username/g' k8s/*.yaml

# Apply all manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml    # ⚠️ Update with real base64 values first!
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/user-service.yaml
kubectl apply -f k8s/crop-service.yaml
kubectl apply -f k8s/sensor-service.yaml
kubectl apply -f k8s/notification-service.yaml
kubectl apply -f k8s/frontend.yaml
```

### Check Status

```bash
# Watch pods starting up
kubectl get pods -n agrotrack -w

# All pods should show STATUS: Running
NAME                                    READY   STATUS    RESTARTS   AGE
crop-service-xxxxx                      1/1     Running   0          2m
frontend-xxxxx                          1/1     Running   0          2m
mongo-xxxxx                             1/1     Running   0          3m
notification-service-xxxxx              1/1     Running   0          2m
sensor-service-xxxxx                    1/1     Running   0          2m
user-service-xxxxx                      1/1     Running   0          2m

# Get service URLs (Minikube)
minikube service frontend -n agrotrack --url
```

### Access via Port Forward (if NodePort not working)

```bash
kubectl port-forward svc/frontend 3000:80 -n agrotrack
# Then open: http://localhost:3000
```

### Kubernetes Self-Healing Demo

```bash
# Delete a pod – Kubernetes will restart it automatically
kubectl delete pod -n agrotrack -l app=user-service

# Watch it come back
kubectl get pods -n agrotrack -w
```

---

## 🔐 Environment Variables

Each service reads from environment variables. **Never hardcode credentials.**

| Service | Variable | Default | Description |
|---|---|---|---|
| user-service | `MONGO_URI` | `mongodb://mongo:27017/agrotrack-users` | MongoDB connection string |
| user-service | `JWT_SECRET` | `agrotrack-dev-secret` | JWT signing secret **(change in prod!)** |
| user-service | `JWT_EXPIRES` | `7d` | JWT token expiry |
| user-service | `PORT` | `3001` | Service port |
| crop-service | `MONGO_URI` | `mongodb://mongo:27017/agrotrack-crops` | MongoDB connection string |
| sensor-service | `MOISTURE_THRESHOLD` | `30` | Alert threshold (%) |
| notification-service | `MOISTURE_THRESHOLD` | `30` | Alert threshold (%) |
| notification-service | `HIGH_TEMP_THRESHOLD` | `40` | High temp threshold (°C) |
| notification-service | `LOW_TEMP_THRESHOLD` | `5` | Low temp threshold (°C) |

---

## 📊 Monitoring & Health Checks

### Health Endpoints

All services expose `/health`:

```bash
curl http://localhost:3001/health
# {"status":"ok","service":"user-service","timestamp":"2024-..."}

curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health
```

### Kubernetes Probes

All deployments include:
- **Liveness probe**: Restarts pod if `/health` fails 3 times
- **Readiness probe**: Removes pod from load balancer until ready

### View Logs

```bash
# Docker Compose
docker-compose logs -f user-service
docker-compose logs -f --tail=50 sensor-service

# Kubernetes
kubectl logs -n agrotrack -l app=user-service -f
kubectl logs -n agrotrack -l app=sensor-service --previous  # Last crashed pod
```

---

## 🔐 Security

- ✅ JWT authentication on protected routes
- ✅ Passwords hashed with bcryptjs (10 rounds)
- ✅ All secrets via environment variables
- ✅ `.env` files excluded from git (`.gitignore`)
- ✅ GitHub Secrets for CI/CD credentials
- ✅ Kubernetes Secrets for runtime credentials
- ✅ Docker images built from trusted base (`node:18-alpine`)
- ✅ CORS enabled (restrict origins in production)

---

## 📝 License

MIT License – Free to use for educational, lab, and production purposes.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'feat: add my feature'`
4. Push branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

*Built with ❤️ for DevOps learners and farm monitoring enthusiasts.*
