variable "admin_email" {
  description = "Email for the generated administrator account"
  type        = string
  default     = "admin@nexo.local"
}

variable "admin_name" {
  description = "Display name for the generated administrator account"
  type        = string
  default     = "Administrador"
}

variable "budget_alert_email" {
  description = "Email address for monthly cost alerts"
  type        = string
  default     = "student@example.com"
}

variable "db_admin_username" {
  description = "Administrator login for the PostgreSQL flexible server"
  type        = string
  default     = "nexoadmin"
}

variable "environment" {
  description = "Target deployment environment"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "location" {
  description = "Azure region for all resources"
  type        = string
  default     = "westus"
}

variable "database_location" {
  description = "Azure region for the PostgreSQL flexible server"
  type        = string
  default     = "canadacentral"
}

variable "project_name" {
  description = "Project name used in resource names and tags"
  type        = string
  default     = "nexo-ecommerce"
}

variable "smtp_from" {
  description = "From address used by the notifications service"
  type        = string
  default     = "no-reply@example.com"
}

variable "smtp_password" {
  description = "SMTP password for the notifications service"
  type        = string
  sensitive   = true
  default     = "replace-me"
}

variable "smtp_username" {
  description = "SMTP username for the notifications service"
  type        = string
  default     = "replace-me"
}

variable "stripe_api_key" {
  description = "Stripe secret API key"
  type        = string
  sensitive   = true
  default     = "sk_test_replace-me"
}

variable "stripe_webhook_secret" {
  description = "Stripe webhook signing secret"
  type        = string
  sensitive   = true
  default     = "whsec_replace-me"
}
