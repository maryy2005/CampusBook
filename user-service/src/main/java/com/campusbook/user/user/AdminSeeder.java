package com.campusbook.user.user;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * ADMIN accounts can't be created through /register. One is created at startup from
 * ADMIN_EMAIL / ADMIN_PASSWORD (if both are set and the account doesn't exist yet).
 */
@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserService userService;
    private final String email;
    private final String password;

    public AdminSeeder(UserService userService,
                       @Value("${app.admin.email:}") String email,
                       @Value("${app.admin.password:}") String password) {
        this.userService = userService;
        this.email = email;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            log.info("No ADMIN_EMAIL/ADMIN_PASSWORD set: skipping admin account creation.");
            return;
        }
        userService.createAdminIfMissing("Admin", "CampusBook", email, password);
        log.info("Admin account ready: {}", email);
    }
}
