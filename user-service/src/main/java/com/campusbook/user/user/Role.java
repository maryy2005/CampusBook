package com.campusbook.user.user;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.text.Normalizer;
import java.util.Locale;

/**
 * In JSON the role is the French label the frontend displays ("Étudiant", "Professeur", "Administrateur").
 * Requests may send either the label or the code (STUDENT / PROFESSOR / ADMIN).
 * The JWT "role" claim always carries the code, for the other services' authorization rules.
 */
public enum Role {
    STUDENT("Étudiant"),
    PROFESSOR("Professeur"),
    /** Manages the resource catalog. Cannot be chosen at registration; created from config at startup. */
    ADMIN("Administrateur");

    private final String label;

    Role(String label) {
        this.label = label;
    }

    @JsonValue
    public String label() {
        return label;
    }

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public static Role fromJson(String value) {
        if (value != null) {
            String wanted = normalize(value);
            for (Role role : values()) {
                if (normalize(role.name()).equals(wanted) || normalize(role.label).equals(wanted)) {
                    return role;
                }
            }
        }
        throw new IllegalArgumentException("Unknown role: " + value);
    }

    // "Étudiant", "etudiant", "ETUDIANT" all match.
    private static String normalize(String s) {
        return Normalizer.normalize(s.trim(), Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase(Locale.ROOT);
    }
}
