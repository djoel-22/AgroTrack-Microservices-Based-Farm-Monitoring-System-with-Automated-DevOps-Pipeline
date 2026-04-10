# ── Terraform Variables ─────────────────────────────────────────────────────

variable "aws_region" {
  description = "AWS region to deploy resources"
  type        = string
  default     = "ap-south-1"  # Mumbai – change to your preferred region
}

variable "project_name" {
  description = "Project name used for resource naming and tagging"
  type        = string
  default     = "agrotrack"
}

variable "environment" {
  description = "Deployment environment (dev, staging, production)"
  type        = string
  default     = "production"
}

variable "instance_type" {
  description = "EC2 instance type (t2.medium recommended for k3s + all services)"
  type        = string
  default     = "t2.medium"
}

variable "key_pair_name" {
  description = "Name of the existing EC2 key pair for SSH access"
  type        = string
  # No default – must be provided at runtime
  # terraform apply -var="key_pair_name=my-key"
}

variable "vpc_id" {
  description = "VPC ID to deploy in (leave empty to use default VPC)"
  type        = string
  default     = ""
}

variable "subnet_id" {
  description = "Subnet ID for the EC2 instance"
  type        = string
  default     = ""
}

variable "allowed_cidr_blocks" {
  description = "CIDR blocks allowed SSH and API access"
  type        = list(string)
  default     = ["0.0.0.0/0"]  # Restrict this in production!
}
