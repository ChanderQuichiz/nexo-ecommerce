package com.nexo.ecommerce.catalog.infrastructure.storage.azure;

import com.azure.core.util.BinaryData;
import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.nexo.ecommerce.catalog.application.ports.ImageStoragePort;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class AzureBlobImageStorageAdapter implements ImageStoragePort {

    private final BlobContainerClient containerClient;
    private final String cdnUrl;

    public AzureBlobImageStorageAdapter(
            BlobContainerClient containerClient,
            @Value("${azure.storage.cdn-url}") String cdnUrl
    ) {
        this.containerClient = containerClient;
        this.cdnUrl = removeTrailingSlash(cdnUrl);
    }

    @Override
    public StoredImage upload(
            byte[] content,
            String contentType,
            String originalFilename
    ) {
        String key = generateKey(originalFilename);
        BlobClient blobClient = containerClient.getBlobClient(key);

        blobClient.upload(BinaryData.fromBytes(content), true);
        blobClient.setHttpHeaders(new BlobHttpHeaders().setContentType(contentType));

        return new StoredImage(
                key,
                cdnUrl + "/" + key
        );
    }

    @Override
    public void delete(String key) {
        containerClient.getBlobClient(key).deleteIfExists();
    }

    private String generateKey(String originalFilename) {
        return "uploads/products/"
                + UUID.randomUUID()
                + getExtension(originalFilename);
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }

        return filename.substring(filename.lastIndexOf("."))
                .toLowerCase();
    }

    private String removeTrailingSlash(String url) {
        return url.endsWith("/")
                ? url.substring(0, url.length() - 1)
                : url;
    }
}
