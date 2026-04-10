# 🌾 AgroTrack – Farm Monitoring System

> **College DevOps Project** | Microservices · Docker · Kubernetes · CI/CD · Terraform · Ansible

A complete web application built on **microservices architecture** demonstrating a full DevOps lifecycle — version control, containerization, automated CI/CD, infrastructure provisioning, configuration management, and Kubernetes deployment with health checks and self-healing.

---

## 📌 Project Title

**AgroTrack: Microservices-Based Farm Monitoring System with Automated DevOps Pipeline**

---

## 🎯 What This Project Does

AgroTrack is a farm monitoring web application with four independent backend services and a React dashboard:

| Service | Port | Responsibility |
|---|---|---|
| **User Service** | 3001 | Registration, login, JWT authentication |
| **Crop Service** | 3002 | Add / update / delete crops |
| **Sensor Service** | 3003 | Record soil moisture + temperature readings |
| **Notification Service** | 3004 | Auto-alerts when sensor thresholds are breached |
| **React Frontend** | 3000 | Dashboard — view crops, sensors, and alerts |

---

## 🧩 DevOps Practices Covered

| Practice | Tool Used |
|---|---|
| Version Control | Git + GitHub |
| Containerization | Docker (one image per service) |
| Multi-service Orchestration | Docker Compose (local dev) |
| CI/CD Automation | GitHub Actions |
| Infrastructure Provisioning | Terraform (Kubernetes provider) |
| Configuration Management | Ansible |
| Container Orchestration | Kubernetes (Minikube) |
| Health Checks / Self-healing | K8s liveness + readiness probes |
| Scalability | K8s replicas = 2 per service |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│              React Frontend  (port 3000)                 │
└──────┬──────────────┬──────────────┬────────────────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
  ┌─────────┐   ┌─────────┐  ┌──────────┐  ┌────────────────┐
  │  User   │   │  Crop   │  │  Sensor  │  │ Notification   │
  │ Service │   │ Service │  │ Service  │  │   Service      │
  │  :3001  │   │  :3002  │  │  :3003   │  │    :3004       │
  └────┬────┘   └────┬────┘  └─────┬────┘  └───────┬────────┘
       └──────────────┴────────────┴────────────────┘
                             │
                      ┌──────▼──────┐
                      │   MongoDB   │
                      └─────────────┘
```

Each service is **independent** — its own process, container, and database collection.

---

## 📁 Project Structure

```
agrotrack/
├── frontend/                    # React dashboard
├── services/
│   ├── user-service/            # Node.js + Express (JWT auth)
│   ├── crop-service/            # Node.js + Express (CRUD)
│   ├── sensor-service/          # Node.js + Express (sensor data)
│   └── notification-service/    # Node.js + Express (alerts)
├── docker/
│   └── docker-compose.yml       # Run everything locally
├── k8s/                         # Kubernetes manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secrets.yaml
│   ├── mongo.yaml
│   ├── user-service.yaml        # Deployment + Service (replicas: 2)
│   ├── crop-service.yaml
│   ├── sensor-service.yaml
│   ├── notification-service.yaml
│   └── frontend.yaml
├── terraform/                   # Provisions K8s namespace + config
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
├── ansible/                     # Installs Docker + Minikube
│   ├── inventory.ini
│   ├── playbook.yml
│   └── roles/
│       ├── docker/tasks/main.yml
│       └── minikube/tasks/main.yml
├── .github/workflows/
│   └── ci-cd.yml                # GitHub Actions pipeline
└── README.md
```

---

## 🚀 Option 1 — Run Locally with Docker Compose

**Requires:** Docker Desktop installed

```bash
cd docker
docker compose up --build
```

Open **http://localhost:3000** → Register → Add crops → Simulate sensor data → View alerts.

To stop:
```bash
docker compose down
```

---

## ⚙️ Option 2 — Full DevOps Demo (Step-by-Step)

### Step 1 – Configuration Management with Ansible

> Installs Docker + Minikube on your machine automatically.

```bash
# On Ubuntu/WSL (Ansible runs on Linux)
cd ansible
pip install ansible
ansible-playbook -i inventory.ini playbook.yml
```

This is idempotent — safe to re-run anytime.

---

### Step 2 – Start Minikube (Local Kubernetes Cluster)

```bash
minikube start --driver=docker --memory=3072 --cpus=2
minikube status   # Confirm: Running
```

---

### Step 3 – Infrastructure Provisioning with Terraform

> Creates the Kubernetes namespace, ConfigMap, and Secret.

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

Expected output:
```
namespace       = "agrotrack"
configmap_name  = "agrotrack-config"
secret_name     = "agrotrack-secrets"
```

---

### Step 4 – Deploy to Kubernetes

> First, set your Docker Hub username in the YAML files:

```bash
# Replace placeholder with your Docker Hub username
# Windows PowerShell:
Get-ChildItem k8s\*.yaml | ForEach-Object {
  (Get-Content $_.FullName) -replace 'DOCKERHUB_USERNAME','your-dockerhub-username' |
  Set-Content $_.FullName
}

# Linux/Mac:
sed -i 's/DOCKERHUB_USERNAME/your-dockerhub-username/g' k8s/*.yaml
```

Then apply all manifests:

```bash
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/user-service.yaml
kubectl apply -f k8s/crop-service.yaml
kubectl apply -f k8s/sensor-service.yaml
kubectl apply -f k8s/notification-service.yaml
kubectl apply -f k8s/frontend.yaml
```

Watch pods come up:
```bash
kubectl get pods -n agrotrack -w
```

All pods should reach `Running` status.

Access the frontend:
```bash
minikube service frontend -n agrotrack --url
# Open the printed URL in your browser
```

---

### Step 5 – Verify Self-Healing (Kubernetes Demo)

```bash
# Delete a pod — Kubernetes auto-restarts it
kubectl delete pod -n agrotrack -l app=user-service

# Watch it respawn
kubectl get pods -n agrotrack -w
```

---

## 🔁 CI/CD Pipeline – GitHub Actions

### Required Secrets (GitHub → Repo Settings → Secrets → Actions)

| Secret | Value |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username |
| `DOCKERHUB_TOKEN` | Docker Hub access token |

**How to get Docker Hub token:**
- Docker Hub → Account Settings → Security → New Access Token

### Pipeline Flow

```
git push → main
     │
     ▼
┌──────────────┐
│ 🧪 Test      │  npm test for all 4 services (parallel)
└──────┬───────┘
       │ pass
       ▼
┌──────────────┐
│ 🐳 Build     │  Build 5 Docker images
│    & Push    │  Push to Docker Hub with :latest + :<git-sha>
└──────────────┘
```

Trigger it:
```bash
git add .
git commit -m "feat: your change"
git push origin main
```

View results at: `GitHub → Actions tab`

---

## 📡 API Reference

### Health Checks (Kubernetes probes use these)
```
GET http://localhost:3001/health  → {"status":"ok","service":"user-service"}
GET http://localhost:3002/health  → {"status":"ok","service":"crop-service"}
GET http://localhost:3003/health  → {"status":"ok","service":"sensor-service"}
GET http://localhost:3004/health  → {"status":"ok","service":"notification-service"}
```

### User Service
```
POST /api/auth/register   body: { username, email, password }
POST /api/auth/login      body: { email, password } → returns JWT token
```

### Crop Service
```
GET    /api/crops         List all crops
POST   /api/crops         Add crop: { crop_name, type, field_location, growth_stage }
PUT    /api/crops/:id     Update crop
DELETE /api/crops/:id     Delete crop
```

### Sensor Service
```
GET  /api/sensors             List readings
POST /api/sensors             Add reading: { soil_moisture, temperature, field_location }
POST /api/sensors/generate    Auto-generate 5 simulated readings
```

### Notification Service
```
GET   /api/notifications              List alerts
POST  /api/notifications/check        { soil_moisture, temperature } → triggers alerts if breached
PATCH /api/notifications/:id/resolve  Mark alert as resolved
```

**Alert Thresholds:**
- Soil moisture **< 30%** → warning/critical alert
- Temperature **> 40°C** → high temperature alert
- Temperature **< 5°C** → frost risk (critical)

---

## ☸️ Kubernetes Features Demonstrated

| Feature | How |
|---|---|
| **Clustering** | Multiple pods per service using `replicas: 2` |
| **Scalability** | `kubectl scale deployment crop-service --replicas=4 -n agrotrack` |
| **Self-healing** | Liveness probes restart failed pods automatically |
| **Health checks** | Readiness probes gate traffic until service is ready |
| **Config management** | ConfigMap for env vars, Secret for sensitive values |
| **Persistent storage** | PersistentVolumeClaim for MongoDB data |

---

## 🔐 Security Practices

- ✅ No hardcoded credentials — all via environment variables
- ✅ `.env` files excluded from Git (`.gitignore`)
- ✅ Passwords hashed with bcryptjs (salt rounds: 10)
- ✅ JWT tokens with expiry
- ✅ Kubernetes Secrets for runtime sensitive values
- ✅ Docker Hub credentials stored as GitHub Secrets

---

## 🛠️ Tech Stack Summary

| Layer | Technology |
|---|---|
| Frontend | React 18, Axios, CSS |
| Backend | Node.js 18, Express.js |
| Database | MongoDB 6.0, Mongoose |
| Auth | JWT + bcryptjs |
| Containerization | Docker (node:18-alpine) |
| Local Orchestration | Docker Compose |
| K8s Cluster | Minikube |
| IaC | Terraform (Kubernetes provider) |
| Config Mgmt | Ansible |
| CI/CD | GitHub Actions |
| Version Control | Git + GitHub |

---

*AgroTrack — College DevOps Project demonstrating end-to-end microservices deployment.*
