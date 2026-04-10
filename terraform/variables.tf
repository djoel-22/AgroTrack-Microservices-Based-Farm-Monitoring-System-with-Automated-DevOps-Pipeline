# ── Terraform Variables (Kubernetes provider — no AWS) ────────────────────────

variable "namespace" {
  description = "Kubernetes namespace for AgroTrack"
  type        = string
  default     = "agrotrack"
}

variable "environment" {
  description = "Deployment environment label"
  type        = string
  default     = "dev"
}

variable "kube_context" {
  description = "kubectl context to use (run 'kubectl config get-contexts' to list)"
  type        = string
  default     = "minikube"   # Change to 'k3s-default' if using k3s
}

variable "moisture_threshold" {
  description = "Soil moisture % below which an alert is triggered"
  type        = number
  default     = 30
}

variable "high_temp_threshold" {
  description = "Temperature °C above which a high-temp alert fires"
  type        = number
  default     = 40
}

variable "low_temp_threshold" {
  description = "Temperature °C below which a frost-risk alert fires"
  type        = number
  default     = 5
}

variable "jwt_secret" {
  description = "JWT signing secret — NEVER hardcode this in real projects"
  type        = string
  default     = "agrotrack-college-secret-key"
  sensitive   = true   # Masked in terraform plan output
}
