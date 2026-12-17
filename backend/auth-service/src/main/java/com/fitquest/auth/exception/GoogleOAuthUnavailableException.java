
package com.fitquest.auth.exception;

public class GoogleOAuthUnavailableException extends RuntimeException {

    public GoogleOAuthUnavailableException(Throwable cause) {
        super("Google authentication service is temporarily unavailable", cause);
    }
}
