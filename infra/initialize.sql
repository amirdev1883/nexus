-- Runs once on provision. Only isolated test clusters need CREATEDB.
\getenv app_password NEXUS_APP_POSTGRES_PASSWORD
\getenv testing NEXUS_TEST_CLUSTER
CREATE ROLE nexus LOGIN PASSWORD :'app_password' NOSUPERUSER NOCREATEROLE NOCREATEDB;
ALTER DATABASE nexus OWNER TO nexus;
\if :testing
ALTER ROLE nexus CREATEDB;
\endif
