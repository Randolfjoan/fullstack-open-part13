-- Exercise 13.2: the SQL commands used to create the blogs table and seed it.
-- Run against the application database, e.g.:
--   psql "$DATABASE_URL" -f commands.sql

CREATE TABLE IF NOT EXISTS blogs (
  id SERIAL PRIMARY KEY,
  author TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0
);

INSERT INTO blogs (author, url, title, likes) VALUES
  ('Dan Abramov', 'https://overreacted.io', 'On let vs const', 0),
  ('Laurenz Albe', 'https://www.laurenzalbe.com', 'Gaps in sequences in PostgreSQL', 0);
