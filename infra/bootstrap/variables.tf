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
  description = "Azure region for the Terraform state resources"
  type        = string
  default     = "westus"
}

variable "project_name" {
  description = "Project name used in resource names and tags"
  type        = string
  default     = "nexo-ecommerce"
}
