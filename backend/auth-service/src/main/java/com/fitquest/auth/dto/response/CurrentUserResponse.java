
package com.fitquest.auth.dto.response;

import java.util.UUID;

public record CurrentUserResponse(
        UUID userId,
        String email,
        boolean emailVerified
) {}
