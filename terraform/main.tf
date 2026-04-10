# ══════════════════════════════════════════════════════════════════════════════
# AgroTrack Terraform – AWS EC2 Infrastructure
# Provisions a VM for running the AgroTrack Kubernetes cluster (k3s)
# ══════════════════════════════════════════════════════════════════════════════
#
# Usage:
#   terraform init
#   terraform plan -var="key_pair_name=my-key"
#   terraform apply -var="key_pair_name=my-key"
#   terraform destroy

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

# ── AWS Provider Configuration ───────────────────────────────────────────────
provider "aws" {
  region = var.aws_region

  # Credentials come from:
  #   - Environment variables: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
  #   - AWS credentials file (~/.aws/credentials)
  #   - IAM role (on EC2 instances)
  # NEVER hardcode credentials here!
}

# ── Data Sources ─────────────────────────────────────────────────────────────

# Use the latest Ubuntu 22.04 LTS AMI
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# ── Security Group ────────────────────────────────────────────────────────────
resource "aws_security_group" "agrotrack_sg" {
  name        = "${var.project_name}-sg"
  description = "Security group for AgroTrack server"
  vpc_id      = var.vpc_id

  # SSH access
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidr_blocks
    description = "SSH"
  }

  # HTTP access
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "HTTP"
  }

  # HTTPS access
  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "HTTPS"
  }

  # AgroTrack NodePort services (30000–30005)
  ingress {
    from_port   = 30000
    to_port     = 30005
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    description = "AgroTrack K8s NodePorts"
  }

  # k3s API server (for kubectl)
  ingress {
    from_port   = 6443
    to_port     = 6443
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidr_blocks
    description = "k3s API server"
  }

  # Allow all outbound
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
    description = "All outbound"
  }

  tags = {
    Name    = "${var.project_name}-sg"
    Project = var.project_name
    Env     = var.environment
  }
}

# ── EC2 Instance ──────────────────────────────────────────────────────────────
resource "aws_instance" "agrotrack_server" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type
  key_name               = var.key_pair_name
  vpc_security_group_ids = [aws_security_group.agrotrack_sg.id]
  subnet_id              = var.subnet_id

  # Storage
  root_block_device {
    volume_type           = "gp3"
    volume_size           = 30
    delete_on_termination = true
    encrypted             = true
  }

  # User data – basic system prep (Ansible handles the rest)
  user_data = <<-EOF
    #!/bin/bash
    set -e
    apt-get update -y
    apt-get install -y python3 python3-pip curl git
    # Create a flag file when done
    touch /tmp/terraform_user_data_complete
  EOF

  tags = {
    Name    = "${var.project_name}-server"
    Project = var.project_name
    Env     = var.environment
  }

  # Ensure security group is created first
  depends_on = [aws_security_group.agrotrack_sg]
}

# ── Elastic IP ────────────────────────────────────────────────────────────────
# Fixed public IP so it doesn't change on restart
resource "aws_eip" "agrotrack_eip" {
  instance = aws_instance.agrotrack_server.id
  domain   = "vpc"

  tags = {
    Name    = "${var.project_name}-eip"
    Project = var.project_name
  }
}
