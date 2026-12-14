resource "azurerm_service_plan" "web" {
  name                = "${local.name_prefix}-web-plan"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  os_type             = "Linux"
  sku_name            = "F1"
  tags                = local.common_tags
}

resource "azurerm_linux_web_app" "web" {
  name                = "${local.name_prefix}-web"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  service_plan_id     = azurerm_service_plan.web.id
  https_only          = true
  tags                = local.common_tags

  site_config {
    always_on        = false
    app_command_line = "node server.js"

    application_stack {
      node_version = "20-lts"
    }
  }
}
