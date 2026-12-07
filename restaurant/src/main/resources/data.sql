-- Jeu de données de démonstration Dar Tabkha.
-- Rejoué à chaque démarrage : les lignes existantes ne sont jamais écrasées.
INSERT INTO restaurants (id, name, address, phone, open) VALUES
    (1, 'Dar Zitoune', '12 avenue Hassan II, Casablanca', '+212 522 123 456', true),
    (2, 'Le Jardin de Fès', '8 rue des Mérinides, Fès', '+212 535 234 567', true),
    (3, 'Riad Safran', '25 rue de la Kasbah, Marrakech', '+212 524 345 678', true),
    (4, 'La Table de Rabat', '4 avenue Mohammed V, Rabat', '+212 537 456 789', true),
    (5, 'Tanjia & Thé', '16 rue de la Liberté, Tanger', '+212 539 567 890', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO meals (id, restaurant_id, name, description, price, available) VALUES
    (1, 1, 'Thé à la menthe et chebakia', 'Thé marocain accompagné de pâtisserie au miel', 28.00, true),
    (2, 1, 'Brochettes kefta', 'Brochettes de viande hachée aux épices', 68.00, true),
    (3, 1, 'Harira maison', 'Soupe marocaine aux lentilles et pois chiches', 32.00, true),
    (4, 1, 'Pastilla au poulet', 'Feuilleté au poulet, amandes et cannelle', 72.00, true),
    (5, 1, 'Couscous aux sept légumes', 'Couscous traditionnel aux légumes de saison', 85.00, true),
    (6, 1, 'Tajine de poulet beldi', 'Poulet mijoté aux olives et citron confit', 78.00, true),
    (7, 2, 'Chebakia maison', 'Pâtisserie marocaine au miel et au sésame', 24.00, true),
    (8, 2, 'Couscous tfaya', 'Couscous au poulet, oignons confits et raisins secs', 92.00, true),
    (9, 2, 'Zaalouk', 'Salade chaude d''aubergines et tomates', 35.00, true),
    (10, 2, 'Briouates au fromage', 'Feuilletés croustillants au fromage et aux herbes', 42.00, true),
    (11, 2, 'Seffa medfouna', 'Vermicelles vapeur, poulet et amandes', 88.00, true),
    (12, 2, 'Tajine de bœuf aux pruneaux', 'Bœuf mijoté aux pruneaux et graines de sésame', 95.00, true),
    (13, 3, 'Jus d''orange frais', 'Jus pressé à la minute', 18.00, true),
    (14, 3, 'Salade marocaine', 'Tomates, concombres, oignons et coriandre', 32.00, true),
    (15, 3, 'Briouates à la viande', 'Feuilletés croustillants à la viande épicée', 46.00, true),
    (16, 3, 'Méchoui', 'Agneau rôti aux épices marocaines', 120.00, true),
    (17, 3, 'Tajine d''agneau aux abricots', 'Agneau fondant aux abricots secs et amandes', 110.00, true),
    (18, 3, 'Tanjia marrakchia', 'Viande mijotée au citron confit et aux épices', 105.00, true),
    (19, 4, 'Orange à la cannelle', 'Tranches d''orange à la cannelle', 20.00, true),
    (20, 4, 'Salade zaalouk', 'Aubergines, tomates et huile d''olive', 34.00, true),
    (21, 4, 'Soupe de poissons', 'Soupe de poisson parfumée aux herbes', 48.00, true),
    (22, 4, 'Pastilla aux fruits de mer', 'Feuilleté aux fruits de mer et vermicelles', 86.00, true),
    (23, 4, 'Tajine de poisson', 'Poisson aux légumes, citron et chermoula', 98.00, true),
    (24, 4, 'Couscous royal', 'Couscous aux légumes et assortiment de viandes', 115.00, true),
    (25, 5, 'Thé à la menthe', 'Thé vert marocain à la menthe fraîche', 20.00, true),
    (26, 5, 'Harira traditionnelle', 'Soupe marocaine aux tomates et aux lentilles', 30.00, true),
    (27, 5, 'Brochettes de poulet', 'Poulet mariné aux épices et grillé', 62.00, true),
    (28, 5, 'Couscous végétarien', 'Couscous aux légumes et pois chiches', 72.00, true),
    (29, 5, 'Tajine de poulet aux citrons', 'Poulet aux olives et citron confit', 82.00, true),
    (30, 5, 'Tajine de kefta aux œufs', 'Boulettes épicées en sauce tomate et œufs', 76.00, true)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('restaurants', 'id'), (SELECT MAX(id) FROM restaurants));
SELECT setval(pg_get_serial_sequence('meals', 'id'), (SELECT MAX(id) FROM meals));
