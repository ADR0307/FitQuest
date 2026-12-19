
CREATE TABLE user_profiles
(
    auth_user_id UUID PRIMARY KEY,

    full_name VARCHAR(100),

    date_of_birth DATE,

    gender VARCHAR(30),

    height_cm NUMERIC(5, 2),

    weight_kg NUMERIC(5, 2),

    activity_level VARCHAR(30),

    fitness_goal VARCHAR(30),

    profile_image_url VARCHAR(500),

    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_user_profile_full_name
        CHECK (full_name IS NULL OR LENGTH(TRIM(full_name)) > 0),

    CONSTRAINT chk_user_profile_height
        CHECK (height_cm IS NULL OR height_cm BETWEEN 50 AND 300),

    CONSTRAINT chk_user_profile_weight
        CHECK (weight_kg IS NULL OR weight_kg BETWEEN 20 AND 500),

    CONSTRAINT chk_user_profile_gender
        CHECK (gender IS NULL OR gender IN (
                                            'MALE',
                                            'FEMALE',
                                            'OTHER',
                                            'PREFER_NOT_TO_SAY'
            )),

    CONSTRAINT chk_user_profile_activity_level
        CHECK (activity_level IS NULL OR activity_level IN (
                                                            'SEDENTARY',
                                                            'LIGHTLY_ACTIVE',
                                                            'MODERATELY_ACTIVE',
                                                            'VERY_ACTIVE',
                                                            'EXTREMELY_ACTIVE'
            )),

    CONSTRAINT chk_user_profile_fitness_goal
        CHECK (fitness_goal IS NULL OR fitness_goal IN (
                                                        'LOSE_WEIGHT',
                                                        'MAINTAIN_WEIGHT',
                                                        'BUILD_MUSCLE',
                                                        'IMPROVE_ENDURANCE',
                                                        'GENERAL_FITNESS'
            ))
);

CREATE INDEX idx_user_profiles_fitness_goal
    ON user_profiles (fitness_goal);

CREATE INDEX idx_user_profiles_created_at
    ON user_profiles (created_at);
