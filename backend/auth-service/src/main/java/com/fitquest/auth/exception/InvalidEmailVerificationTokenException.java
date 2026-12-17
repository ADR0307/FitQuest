
package com.fitquest.auth.exception;

public class InvalidEmailVerificationTokenException
        extends RuntimeException {

    public InvalidEmailVerificationTokenException() {
        super("The email verification token is invalid or has expired");
    }
}
