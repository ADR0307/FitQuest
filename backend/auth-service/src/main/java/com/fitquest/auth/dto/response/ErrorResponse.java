
package com.fitquest.auth.dto.response;

public record ErrorResponse(
        int status,
        String error,
        String message
) {}

