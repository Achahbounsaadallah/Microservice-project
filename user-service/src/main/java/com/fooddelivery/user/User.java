package com.fooddelivery.user;
import jakarta.persistence.*; import lombok.*;
@Entity @Getter @Setter @NoArgsConstructor @Table(name="users", uniqueConstraints=@UniqueConstraint(columnNames="email"))
public class User { @Id @GeneratedValue(strategy=GenerationType.UUID) private String id; @Column(nullable=false) private String email; @Column(nullable=false) private String passwordHash; @Enumerated(EnumType.STRING) private Role role=Role.CLIENT; public User(String email,String hash,Role role){this.email=email;this.passwordHash=hash;this.role=role;} public enum Role { CLIENT, RESTAURATEUR, LIVREUR, ADMIN } }
