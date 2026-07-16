CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);

INSERT INTO users (username, password)
VALUES ('demo', 'password123')
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    task TEXT NOT NULL,
    done BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO todos (task, done)
VALUES
    ('Install Docker Desktop', TRUE),
    ('Run docker-compose up', FALSE),
    ('Celebrate a working stack', FALSE);
