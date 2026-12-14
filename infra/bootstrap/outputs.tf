output "backend_config" {
  description = "Values for infra/backend.hcl"
  value = {
    resource_group_name  = azurerm_resource_group.state.name
    storage_account_name = azurerm_storage_account.state.name
    container_name       = azurerm_storage_container.state.name
    key                  = "${var.project_name}/${var.environment}/terraform.tfstate"
    use_azuread_auth     = "true"
  }
}

output "subscription_id" {
  description = "Azure subscription ID used for the state backend"
  value       = data.azurerm_client_config.current.subscription_id
}

output "tenant_id" {
  description = "Azure tenant ID used for the state backend"
  value       = data.azurerm_client_config.current.tenant_id
}
