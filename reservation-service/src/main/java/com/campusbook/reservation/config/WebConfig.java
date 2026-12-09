package com.campusbook.reservation.config;

import com.campusbook.reservation.auth.CurrentUserArgumentResolver;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

	private final CurrentUserArgumentResolver currentUserResolver;
	private final String[] allowedOrigins;

	public WebConfig(CurrentUserArgumentResolver currentUserResolver,
			@Value("${app.cors.allowed-origins}") String[] allowedOrigins) {
		this.currentUserResolver = currentUserResolver;
		this.allowedOrigins = allowedOrigins;
	}

	@Override
	public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
		resolvers.add(currentUserResolver);
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/api/**")
				.allowedOrigins(allowedOrigins)
				.allowedMethods("GET", "POST", "PATCH", "OPTIONS")
				.allowedHeaders("Authorization", "Content-Type");
	}
}
