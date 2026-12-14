package com.nexo.ecommerce.catalog.infrastructure.config;

import com.azure.identity.DefaultAzureCredentialBuilder;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobContainerClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AzureBlobStorageConfig {

    @Bean
    public BlobContainerClient blobContainerClient(
            @Value("${azure.storage.account-name}") String accountName,
            @Value("${azure.storage.container-name}") String containerName
    ) {
        String endpoint = "https://" + accountName + ".blob.core.windows.net";
        return new BlobContainerClientBuilder()
                .endpoint(endpoint)
                .containerName(containerName)
                .credential(new DefaultAzureCredentialBuilder().build())
                .buildClient();
    }
}
