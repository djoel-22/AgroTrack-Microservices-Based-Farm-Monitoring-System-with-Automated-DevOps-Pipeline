# ══════════════════════════════════════════════════════════════════════════════
# AgroTrack - Terraform Infrastructure (College Project)
#
# Purpose: Provision AgroTrack Kubernetes resources declaratively using
#          Terraform's Kubernetes provider — NO cloud account needed.
#
# What this does:
#   - Creates the "agrotrack" namespace
#   - Applies the ConfigMap (shared environment variables)
#   - Applies the Kubernetes Secret (JWT key etc.)
#
# Prerequisites:
#   - Minikube running:  minikube start
#   - kubectl configured: kubectl get nodes
#   - Terraform installed: terraform --version
#
# Usage:
#   terraform init
#   terraform plan
#   terraform apply
#   terraform destroy
# ══════════════════════════════════════════════════════════════════════════════

terraform {
  required_version = ">= 1.0"
  required_providers {
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.25"
    }
  }
}

# ── Provider: use the current kubeconfig (Minikube, k3s, or any cluster) ─────
provider "kubernetes" {
  # Reads from ~/.kube/config automatically
  # Points to whatever cluster is active (minikube, k3s, etc.)
  config_path    = "~/.kube/config"
  config_context = var.kube_context
}

# ── Resource 1: Namespace ─────────────────────────────────────────────────────
resource "kubernetes_namespace" "agrotrack" {
  metadata {
    name = var.namespace

    labels = {
      app     = "agrotrack"
      env     = var.environment
      project = "college-devops"
    }
  }
}

# ── Resource 2: ConfigMap (shared environment variables) ──────────────────────
resource "kubernetes_config_map" "agrotrack_config" {
  metadata {
    name      = "agrotrack-config"
    namespace = kubernetes_namespace.agrotrack.metadata[0].name
  }

  data = {
    MOISTURE_THRESHOLD   = tostring(var.moisture_threshold)
    HIGH_TEMP_THRESHOLD  = tostring(var.high_temp_threshold)
    LOW_TEMP_THRESHOLD   = tostring(var.low_temp_threshold)
    JWT_EXPIRES          = "7d"

    # MongoDB URIs pointing to the in-cluster mongo service
    MONGO_URI_USERS          = "mongodb://mongo-service:27017/agrotrack-users"
    MONGO_URI_CROPS          = "mongodb://mongo-service:27017/agrotrack-crops"
    MONGO_URI_SENSORS        = "mongodb://mongo-service:27017/agrotrack-sensors"
    MONGO_URI_NOTIFICATIONS  = "mongodb://mongo-service:27017/agrotrack-notifications"
  }
}

# ── Resource 3: Secret (sensitive values) ────────────────────────────────────
resource "kubernetes_secret" "agrotrack_secrets" {
  metadata {
    name      = "agrotrack-secrets"
    namespace = kubernetes_namespace.agrotrack.metadata[0].name
  }

  # Terraform automatically base64-encodes these values
  data = {
    JWT_SECRET = var.jwt_secret
  }

  type = "Opaque"
}
