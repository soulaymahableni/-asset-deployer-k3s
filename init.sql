CREATE TABLE IF NOT EXISTS "tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" varchar(20) DEFAULT 'pending' NOT NULL
);

INSERT INTO "tasks" ("title", "description", "status") VALUES
    ('Setup Docker', 'Write Dockerfile and docker-compose.yml', 'completed'),
    ('Deploy application', 'Test the Docker compose setup', 'in-progress'),
    ('Write documentation', 'Prepare the README with screenshots', 'pending')
ON CONFLICT DO NOTHING;