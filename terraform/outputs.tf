# ── Terraform Outputs ───────────────────────────────────────────────────────

output "server_public_ip" {
  description = "Public IP address of the AgroTrack server (Elastic IP)"
  value       = aws_eip.agrotrack_eip.public_ip
}

output "server_private_ip" {
  description = "Private IP address of the AgroTrack server"
  value       = aws_instance.agrotrack_server.private_ip
}

output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.agrotrack_server.id
}

output "ssh_command" {
  description = "SSH command to connect to the server"
  value       = "ssh -i ~/.ssh/${var.key_pair_name}.pem ubuntu@${aws_eip.agrotrack_eip.public_ip}"
}

output "agrotrack_frontend_url" {
  description = "URL to access the AgroTrack frontend"
  value       = "http://${aws_eip.agrotrack_eip.public_ip}:30000"
}

output "service_urls" {
  description = "URLs for all AgroTrack microservices"
  value = {
    frontend             = "http://${aws_eip.agrotrack_eip.public_ip}:30000"
    user_service         = "http://${aws_eip.agrotrack_eip.public_ip}:30001"
    crop_service         = "http://${aws_eip.agrotrack_eip.public_ip}:30002"
    sensor_service       = "http://${aws_eip.agrotrack_eip.public_ip}:30003"
    notification_service = "http://${aws_eip.agrotrack_eip.public_ip}:30004"
  }
}
