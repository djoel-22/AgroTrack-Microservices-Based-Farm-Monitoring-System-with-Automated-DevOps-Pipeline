# ── Terraform Outputs ────────────────────────────────────────────────────────

output "namespace" {
  description = "Kubernetes namespace where AgroTrack is deployed"
  value       = kubernetes_namespace.agrotrack.metadata[0].name
}

output "configmap_name" {
  description = "Name of the ConfigMap created"
  value       = kubernetes_config_map.agrotrack_config.metadata[0].name
}

output "secret_name" {
  description = "Name of the Secret created"
  value       = kubernetes_secret.agrotrack_secrets.metadata[0].name
}

output "next_steps" {
  description = "Commands to deploy the app after terraform apply"
  value       = <<-EOT
    ─────────────────────────────────────────────────────
    Terraform provisioned the namespace and config!
    Now deploy the app with kubectl:

      kubectl apply -f ../k8s/mongo.yaml
      kubectl apply -f ../k8s/user-service.yaml
      kubectl apply -f ../k8s/crop-service.yaml
      kubectl apply -f ../k8s/sensor-service.yaml
      kubectl apply -f ../k8s/notification-service.yaml
      kubectl apply -f ../k8s/frontend.yaml

    Then access the frontend:
      minikube service frontend -n agrotrack --url
    ─────────────────────────────────────────────────────
  EOT
}
