resource "azurerm_container_app_environment" "main" {
  name                       = "${local.name_prefix}-env3"
  resource_group_name        = azurerm_resource_group.main.name
  location                   = azurerm_resource_group.main.location
  log_analytics_workspace_id = azurerm_log_analytics_workspace.main.id
  tags                       = local.common_tags

  workload_profile {
    name                  = "Consumption"
    workload_profile_type = "Consumption"
  }
}

resource "azapi_update_resource" "aca_environment_mode" {
  type        = "Microsoft.App/managedEnvironments@2026-07-01"
  resource_id = azurerm_container_app_environment.main.id

  body = {
    location = "West US"
    tags     = local.common_tags
    properties = {
      environmentMode = "WorkloadProfiles"
      appLogsConfiguration = {
        destination = "log-analytics"
        logAnalyticsConfiguration = {
          customerId = azurerm_log_analytics_workspace.main.workspace_id
          sharedKey  = azurerm_log_analytics_workspace.main.primary_shared_key
        }
      }
      workloadProfiles = [
        {
          name                = "Consumption"
          workloadProfileType = "Consumption"
        }
      ]
      zoneRedundant       = false
      publicNetworkAccess = "Enabled"
    }
  }
}

resource "azurerm_container_app_environment_storage" "rabbitmq" {
  name                         = "rabbitmq-data"
  container_app_environment_id = azurerm_container_app_environment.main.id
  account_name                 = azurerm_storage_account.main.name
  share_name                   = azurerm_storage_share.rabbitmq.name
  access_key                   = azurerm_storage_account.main.primary_access_key
  access_mode                  = "ReadWrite"

  depends_on = [azapi_update_resource.aca_environment_mode]
}

resource "azurerm_container_app" "redis" {
  name                         = "${local.name_prefix}-redis"
  resource_group_name          = azurerm_resource_group.main.name
  container_app_environment_id = azurerm_container_app_environment.main.id
  workload_profile_name        = "Consumption"
  revision_mode                = "Single"
  tags                         = local.common_tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  secret {
    name  = "redis-password"
    value = random_password.redis.result
  }

  template {
    min_replicas = 1
    max_replicas = 1

    container {
      name   = "redis"
      image  = "redis:7-alpine"
      cpu    = 0.25
      memory = "0.5Gi"

      command = ["sh", "-c", "redis-server --appendonly no --requirepass \"$REDIS_PASSWORD\""]

      env {
        name        = "REDIS_PASSWORD"
        secret_name = "redis-password"
      }
    }
  }

  ingress {
    external_enabled = false
    target_port      = 6379
    transport        = "tcp"

    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }
}

resource "azurerm_container_app" "rabbitmq" {
  name                         = "${local.name_prefix}-rabbitmq"
  resource_group_name          = azurerm_resource_group.main.name
  container_app_environment_id = azurerm_container_app_environment.main.id
  workload_profile_name        = "Consumption"
  revision_mode                = "Single"
  tags                         = local.common_tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  secret {
    name  = "rabbitmq-username"
    value = local.secret_values["rabbitmq-username"]
  }

  secret {
    name  = "rabbitmq-password"
    value = random_password.rabbitmq.result
  }

  template {
    min_replicas = 1
    max_replicas = 1

    volume {
      name         = "rabbitmq-data"
      storage_name = azurerm_container_app_environment_storage.rabbitmq.name
      storage_type = "AzureFile"
    }

    container {
      name   = "rabbitmq"
      image  = "rabbitmq:3.13-management-alpine"
      cpu    = 0.5
      memory = "1Gi"

      env {
        name        = "RABBITMQ_DEFAULT_USER"
        secret_name = "rabbitmq-username"
      }

      env {
        name        = "RABBITMQ_DEFAULT_PASS"
        secret_name = "rabbitmq-password"
      }

      env {
        name  = "RABBITMQ_SERVER_ADDITIONAL_ERL_ARGS"
        value = "-rabbit vm_memory_high_watermark 0.75"
      }

      volume_mounts {
        name = "rabbitmq-data"
        path = "/var/lib/rabbitmq/mnesia"
      }
    }
  }

  ingress {
    external_enabled = false
    target_port      = 5672
    transport        = "tcp"

    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }
}

resource "azurerm_container_app" "service" {
  for_each = local.services

  name                         = "${local.name_prefix}-${each.key}"
  resource_group_name          = azurerm_resource_group.main.name
  container_app_environment_id = azurerm_container_app_environment.main.id
  workload_profile_name        = "Consumption"
  revision_mode                = "Single"
  tags                         = local.common_tags

  identity {
    type         = "UserAssigned"
    identity_ids = [azurerm_user_assigned_identity.app.id]
  }

  dynamic "secret" {
    for_each = each.value.secrets

    content {
      name  = secret.value
      value = local.secret_values[secret.value]
    }
  }

  registry {
    server   = azurerm_container_registry.main.login_server
    identity = azurerm_user_assigned_identity.app.id
  }

  template {
    min_replicas = lookup(each.value, "min_replicas", 0)
    max_replicas = 1

    container {
      name   = each.key
      image  = each.value.image
      cpu    = each.value.cpu
      memory = each.value.memory

      dynamic "env" {
        for_each = each.value.env

        content {
          name  = env.value.name
          value = env.value.value
        }
      }

      dynamic "env" {
        for_each = each.value.env_secrets

        content {
          name        = env.value.name
          secret_name = env.value.secret
        }
      }

      liveness_probe {
        transport               = "HTTP"
        path                    = "/actuator/health"
        port                    = each.value.port
        initial_delay           = 60
        interval_seconds        = 10
        timeout                 = 5
        failure_count_threshold = 3
      }

      readiness_probe {
        transport               = "HTTP"
        path                    = "/actuator/health"
        port                    = each.value.port
        initial_delay           = 15
        interval_seconds        = 10
        timeout                 = 5
        failure_count_threshold = 3
      }
    }
  }

  ingress {
    external_enabled = each.value.external
    target_port      = each.value.port

    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }

  depends_on = [time_sleep.role_propagation]
}
