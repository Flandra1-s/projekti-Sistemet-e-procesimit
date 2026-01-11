DROP USER IF EXISTS coffee_user;
CREATE USER coffee_user WITH PASSWORD 'CoffeePass123!';

CREATE DATABASE coffee_db OWNER coffee_user;


GRANT ALL PRIVILEGES ON DATABASE coffee_db TO coffee_user;

\c coffee_db
GRANT ALL ON SCHEMA public TO coffee_user;



