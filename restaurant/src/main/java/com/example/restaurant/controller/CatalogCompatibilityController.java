package com.example.restaurant.controller;

import com.example.restaurant.entity.Meal;
import com.example.restaurant.entity.Restaurant;
import com.example.restaurant.repository.MealRepository;
import com.example.restaurant.repository.RestaurantRepository;
import java.math.BigDecimal;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Stable UUID contract consumed by the existing cart/order module. */
@RestController
@RequestMapping("/api/v1")
public class CatalogCompatibilityController {

    private final RestaurantRepository restaurants;
    private final MealRepository meals;

    public CatalogCompatibilityController(
            RestaurantRepository restaurants,
            MealRepository meals
    ) {
        this.restaurants = restaurants;
        this.meals = meals;
    }

    @GetMapping("/restaurants/{id}")
    public RestaurantView restaurant(@PathVariable UUID id) {
        Restaurant restaurant = restaurants.findById(id.getLeastSignificantBits())
                .orElseThrow();

        return new RestaurantView(id, restaurant.getName(), restaurant.isOpen());
    }

    @GetMapping("/variants/{id}")
    public MealView meal(@PathVariable UUID id) {
        Meal meal = meals.findById(id.getLeastSignificantBits())
                .orElseThrow();
        UUID restaurantId = catalogUuidForId(meal.getRestaurant().getId());

        return new MealView(
                id,
                id,
                restaurantId,
                meal.getName(),
                "Standard",
                meal.getPrice(),
                meal.isAvailable()
        );
    }

    static UUID catalogUuidForId(long id) {
        return UUID.fromString("00000000-0000-0000-0000-%012d".formatted(id));
    }

    public record RestaurantView(UUID id, String name, boolean active) {
    }

    public record MealView(
            UUID id,
            UUID mealId,
            UUID restaurantId,
            String mealName,
            String size,
            BigDecimal price,
            boolean available
    ) {
    }
}
