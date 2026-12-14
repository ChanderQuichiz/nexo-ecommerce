resource "azurerm_log_analytics_workspace" "main" {
  name                = "${local.name_prefix}-logs"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  sku                 = "PerGB2018"
  retention_in_days   = 30
  tags                = local.common_tags
}

resource "azurerm_application_insights" "main" {
  name                = "${local.name_prefix}-insights"
  resource_group_name = azurerm_resource_group.main.name
  location            = azurerm_resource_group.main.location
  application_type    = "web"
  workspace_id        = azurerm_log_analytics_workspace.main.id
  tags                = local.common_tags
}

resource "azurerm_monitor_action_group" "budget" {
  name                = "${local.name_prefix}-budget"
  resource_group_name = azurerm_resource_group.main.name
  short_name          = "nexobudget"
  tags                = local.common_tags

  email_receiver {
    name          = "student"
    email_address = var.budget_alert_email
  }
}

locals {
  budget_start = "2026-11-01T00:00:00Z"
  budget_end   = "2027-11-01T00:00:00Z"
}

resource "azurerm_consumption_budget_resource_group" "main" {
  name              = "${local.name_prefix}-budget"
  resource_group_id = azurerm_resource_group.main.id
  amount            = 20
  time_grain        = "Monthly"

  time_period {
    start_date = local.budget_start
    end_date   = local.budget_end
  }

  notification {
    enabled        = true
    operator       = "GreaterThan"
    threshold      = 80
    contact_emails = [var.budget_alert_email]
  }

  notification {
    enabled        = true
    operator       = "GreaterThan"
    threshold      = 100
    contact_emails = [var.budget_alert_email]
  }
}
