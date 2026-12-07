package com.example.restaurant.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class CatalogCompatibilityControllerTest {

    @Test
    void catalogUuidForId_matchesStableUuidContractUsedByCartService() {
        assertEquals(
                UUID.fromString("00000000-0000-0000-0000-000000000001"),
                CatalogCompatibilityController.catalogUuidForId(1L)
        );
        assertEquals(
                UUID.fromString("00000000-0000-0000-0000-000000000123"),
                CatalogCompatibilityController.catalogUuidForId(123L)
        );
    }
}
