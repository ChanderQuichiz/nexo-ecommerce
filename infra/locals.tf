locals {
  name_prefix          = "${var.project_name}-${var.environment}"
  key_vault_name       = "nexoech-kv-${random_string.suffix.result}"
  registry_name        = "nexoech${random_string.suffix.result}"
  storage_account_name = "nexoech${random_string.suffix.result}"

  common_tags = {
    Environment = var.environment
    ManagedBy   = "Terraform"
    Project     = var.project_name
  }

  secret_values = {
    admin-email           = var.admin_email
    admin-name            = var.admin_name
    admin-password        = random_password.admin.result
    database-password     = random_password.database.result
    database-username     = var.db_admin_username
    internal-api-key      = random_password.internal_api_key.result
    jwt-secret            = random_password.jwt.result
    rabbitmq-password     = random_password.rabbitmq.result
    rabbitmq-username     = "nexo"
    redis-password        = random_password.redis.result
    smtp-from             = var.smtp_from
    smtp-password         = var.smtp_password
    smtp-username         = var.smtp_username
    stripe-api-key        = var.stripe_api_key
    stripe-webhook-secret = var.stripe_webhook_secret
  }

  secret_ids = {
    for key, secret in azurerm_key_vault_secret.main : key => secret.id
  }

  services = {
    gateway = {
      cpu          = 0.5
      external     = true
      min_replicas = 1
      image        = "${azurerm_container_registry.main.login_server}/${var.project_name}/gateway:latest"
      memory       = "1Gi"
      port         = 8082
      env = [
        { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
        { name = "GATEWAY_CORS_ALLOWED_ORIGINS", value = "https://${azurerm_linux_web_app.web.default_hostname}" },
        { name = "AUTH_SERVICE_URL", value = "http://${local.name_prefix}-auth" },
        { name = "ORDERS_SERVICE_URL", value = "http://${local.name_prefix}-orders" },
        { name = "CATALOG_SERVICE_URL", value = "http://${local.name_prefix}-catalog" },
        { name = "NOTIFICATIONS_SERVICE_URL", value = "http://${local.name_prefix}-notifications" }
      ]
      env_secrets = []
      secrets     = []
    }
    auth = {
      cpu          = 0.5
      external     = false
      min_replicas = 1
      image        = "${azurerm_container_registry.main.login_server}/${var.project_name}/auth:latest"
      memory       = "1Gi"
      port         = 8084
      env = [
        { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
        { name = "AUTH_DATABASE_URL", value = "jdbc:postgresql://${azurerm_postgresql_flexible_server.main.fqdn}:5432/nexo?currentSchema=auth&sslmode=require" },
        { name = "AUTH_REDIS_HOST", value = "${local.name_prefix}-redis" },
        { name = "AUTH_REDIS_PORT", value = "6379" },
        { name = "AUTH_CORS_ALLOWED_ORIGINS", value = "https://${azurerm_linux_web_app.web.default_hostname}" }
      ]
      env_secrets = [
        { name = "AUTH_DATABASE_USERNAME", secret = "database-username" },
        { name = "AUTH_DATABASE_PASSWORD", secret = "database-password" },
        { name = "AUTH_REDIS_PASSWORD", secret = "redis-password" },
        { name = "AUTH_JWT_SECRET", secret = "jwt-secret" },
        { name = "AUTH_ADMIN_NAME", secret = "admin-name" },
        { name = "AUTH_ADMIN_EMAIL", secret = "admin-email" },
        { name = "AUTH_ADMIN_PASSWORD", secret = "admin-password" },
        { name = "AUTH_INTERNAL_API_KEY", secret = "internal-api-key" }
      ]
      secrets = [
        "database-username",
        "database-password",
        "redis-password",
        "jwt-secret",
        "admin-name",
        "admin-email",
        "admin-password",
        "internal-api-key"
      ]
    }
    orders = {
      cpu          = 0.5
      external     = false
      min_replicas = 1
      image        = "${azurerm_container_registry.main.login_server}/${var.project_name}/orders:latest"
      memory       = "1Gi"
      port         = 8080
      env = [
        { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
        { name = "ORDERS_DATABASE_URL", value = "jdbc:postgresql://${azurerm_postgresql_flexible_server.main.fqdn}:5432/nexo?currentSchema=orders&sslmode=require" },
        { name = "ORDERS_RABBITMQ_HOST", value = "${local.name_prefix}-rabbitmq" },
        { name = "ORDERS_RABBITMQ_PORT", value = "5672" },
        { name = "ORDERS_RABBITMQ_VIRTUAL_HOST", value = "/" },
        { name = "SPRING_RABBITMQ_SSL_ENABLED", value = "false" },
        { name = "CATALOG_SERVICE_URL", value = "http://${local.name_prefix}-catalog" }
      ]
      env_secrets = [
        { name = "ORDERS_DATABASE_USERNAME", secret = "database-username" },
        { name = "ORDERS_DATABASE_PASSWORD", secret = "database-password" },
        { name = "ORDERS_RABBITMQ_USERNAME", secret = "rabbitmq-username" },
        { name = "ORDERS_RABBITMQ_PASSWORD", secret = "rabbitmq-password" },
        { name = "ORDERS_STRIPE_API_KEY", secret = "stripe-api-key" },
        { name = "ORDERS_STRIPE_WEBHOOK_SECRET", secret = "stripe-webhook-secret" }
      ]
      secrets = [
        "database-username",
        "database-password",
        "rabbitmq-username",
        "rabbitmq-password",
        "stripe-api-key",
        "stripe-webhook-secret"
      ]
    }
    catalog = {
      cpu          = 0.5
      external     = false
      min_replicas = 1
      image        = "${azurerm_container_registry.main.login_server}/${var.project_name}/catalog:latest"
      memory       = "1Gi"
      port         = 8081
      env = [
        { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
        { name = "CATALOG_DATABASE_URL", value = "jdbc:postgresql://${azurerm_postgresql_flexible_server.main.fqdn}:5432/nexo?currentSchema=catalog&sslmode=require" },
        { name = "AZURE_STORAGE_ACCOUNT_NAME", value = azurerm_storage_account.main.name },
        { name = "AZURE_STORAGE_CONTAINER_NAME", value = azurerm_storage_container.images.name },
        { name = "AZURE_STORAGE_CDN_URL", value = "${azurerm_storage_account.main.primary_blob_endpoint}${azurerm_storage_container.images.name}" },
        { name = "AZURE_CLIENT_ID", value = azurerm_user_assigned_identity.app.client_id }
      ]
      env_secrets = [
        { name = "CATALOG_DATABASE_USERNAME", secret = "database-username" },
        { name = "CATALOG_DATABASE_PASSWORD", secret = "database-password" }
      ]
      secrets = [
        "database-username",
        "database-password"
      ]
    }
    notifications = {
      cpu          = 0.5
      external     = false
      min_replicas = 1
      image        = "${azurerm_container_registry.main.login_server}/${var.project_name}/notifications:latest"
      memory       = "1Gi"
      port         = 8083
      env = [
        { name = "SPRING_PROFILES_ACTIVE", value = "prod" },
        { name = "NOTIFICATIONS_RABBITMQ_HOST", value = "${local.name_prefix}-rabbitmq" },
        { name = "NOTIFICATIONS_RABBITMQ_PORT", value = "5672" },
        { name = "NOTIFICATIONS_RABBITMQ_VIRTUAL_HOST", value = "/" },
        { name = "NOTIFICATIONS_RABBITMQ_SSL_ENABLED", value = "false" },
        { name = "NOTIFICATIONS_MAIL_HOST", value = "smtp.gmail.com" },
        { name = "NOTIFICATIONS_MAIL_PORT", value = "587" },
        { name = "MANAGEMENT_HEALTH_RABBIT_ENABLED", value = "false" },
        { name = "AUTH_SERVICE_URL", value = "http://${local.name_prefix}-auth" },
        { name = "ORDERS_SERVICE_URL", value = "http://${local.name_prefix}-orders" }
      ]
      env_secrets = [
        { name = "NOTIFICATIONS_RABBITMQ_USERNAME", secret = "rabbitmq-username" },
        { name = "NOTIFICATIONS_RABBITMQ_PASSWORD", secret = "rabbitmq-password" },
        { name = "NOTIFICATIONS_INTERNAL_API_KEY", secret = "internal-api-key" },
        { name = "NOTIFICATIONS_MAIL_USERNAME", secret = "smtp-username" },
        { name = "NOTIFICATIONS_MAIL_PASSWORD", secret = "smtp-password" },
        { name = "NOTIFICATIONS_MAIL_FROM", secret = "smtp-from" }
      ]
      secrets = [
        "rabbitmq-username",
        "rabbitmq-password",
        "internal-api-key",
        "smtp-username",
        "smtp-password",
        "smtp-from"
      ]
    }
  }
}
