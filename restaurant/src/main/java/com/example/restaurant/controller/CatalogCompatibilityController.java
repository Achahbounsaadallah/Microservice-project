package com.example.restaurant.controller;

import com.example.restaurant.entity.Meal;
import com.example.restaurant.entity.Restaurant;
import com.example.restaurant.repository.MealRepository;
import com.example.restaurant.repository.RestaurantRepository;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.UUID;

/** Stable UUID contract consumed by the existing cart/order module. */
@RestController
@RequestMapping("/api/v1")
public class CatalogCompatibilityController {
    private final RestaurantRepository restaurants;
    private final MealRepository meals;
    public CatalogCompatibilityController(RestaurantRepository restaurants, MealRepository meals) { this.restaurants=restaurants; this.meals=meals; }
    @GetMapping("/restaurants/{id}") public RestaurantView restaurant(@PathVariable UUID id) {
        Restaurant r=restaurants.findById(id.getLeastSignificantBits()).orElseThrow();
        return new RestaurantView(id,r.getName(),r.isOpen());
    }
    @GetMapping("/variants/{id}") public MealView meal(@PathVariable UUID id) {
        Meal m=meals.findById(id.getLeastSignificantBits()).orElseThrow();
        return new MealView(id,id,UUID.nameUUIDFromBytes(("restaurant:"+m.getRestaurant().getId()).getBytes()),m.getName(),null,m.getPrice(),m.isAvailable());
    }
    public record RestaurantView(UUID id,String name,boolean active) {}
    public record MealView(UUID id,UUID mealId,UUID restaurantId,String mealName,String size,BigDecimal price,boolean available) {}
}
