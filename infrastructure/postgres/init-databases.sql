
SELECT 'CREATE DATABASE auth_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'auth_db')\gexec

SELECT 'CREATE DATABASE user_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'user_db')\gexec

SELECT 'CREATE DATABASE nutrition_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'nutrition_db')\gexec

SELECT 'CREATE DATABASE workout_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'workout_db')\gexec

SELECT 'CREATE DATABASE gamification_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'gamification_db')\gexec

SELECT 'CREATE DATABASE notification_db'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'notification_db')\gexec
