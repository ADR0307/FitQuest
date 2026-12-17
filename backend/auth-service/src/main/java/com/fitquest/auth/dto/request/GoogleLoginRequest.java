
package com.fitquest.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GoogleLoginRequest(

        @NotBlank(message = "Google ID token is required")
        @Size(max = 8192, message = "Google ID token is too long")
        String idToken

) {
}
