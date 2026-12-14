output "acr_login_server" {
  description = "Login server for the Azure Container Registry"
  value       = azurerm_container_registry.main.login_server
}

output "acr_push_commands" {
  description = "Docker build and push commands for each Java service"
  value = {
    for service in sort(keys(local.services)) : service =>
    "az acr login --name ${azurerm_container_registry.main.name} && docker build --platform linux/amd64 -t ${azurerm_container_registry.main.login_server}/${var.project_name}/${service}:latest ./services/${service} && docker push ${azurerm_container_registry.main.login_server}/${var.project_name}/${service}:latest"
  }
}

output "admin_password" {
  description = "Generated administrator password"
  value       = random_password.admin.result
  sensitive   = true
}

output "container_apps_environment_domain" {
  description = "Default domain of the Container Apps environment"
  value       = azurerm_container_app_environment.main.default_domain
}

output "database_fqdn" {
  description = "Fully qualified domain name of the PostgreSQL flexible server"
  value       = azurerm_postgresql_flexible_server.main.fqdn
}

output "frontend_api_url" {
  description = "API base URL to bake into the Angular production build"
  value       = "https://${azurerm_container_app.service["gateway"].ingress[0].fqdn}/api"
}

output "frontend_url" {
  description = "Default HTTPS hostname of the Angular Static Web App"
  value       = "https://${azurerm_linux_web_app.web.default_hostname}"
}

output "gateway_url" {
  description = "Public HTTPS URL of the gateway Container App"
  value       = "https://${azurerm_container_app.service["gateway"].ingress[0].fqdn}"
}

output "key_vault_name" {
  description = "Name of the Key Vault storing application secrets"
  value       = azurerm_key_vault.main.name
}

output "postgres_database" {
  description = "PostgreSQL database used by all Java services"
  value       = azurerm_postgresql_flexible_server_database.main.name
}

output "rabbitmq_url" {
  description = "Internal RabbitMQ host and AMQP port"
  value       = "${local.name_prefix}-rabbitmq:5672"
}

output "redis_url" {
  description = "Internal Redis host and port"
  value       = "${local.name_prefix}-redis:6379"
}

output "resource_group_name" {
  description = "Resource group containing the application resources"
  value       = azurerm_resource_group.main.name
}

output "web_app_name" {
  description = "App Service name used to publish the Angular build"
  value       = azurerm_linux_web_app.web.name
}

output "storage_account_name" {
  description = "Storage account used for product images and RabbitMQ files"
  value       = azurerm_storage_account.main.name
}
