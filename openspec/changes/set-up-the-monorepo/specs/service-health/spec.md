# Spec Delta

## Purpose

Lets operators and automated tools tell whether the API is running and able to serve requests, without revealing how it is built.

## ADDED Requirements

### Requirement: The API reports that it is running
The API SHALL answer a liveness check successfully while its process can handle requests, whether or not the database is reachable.

#### Scenario: The database is unavailable
- **GIVEN** the API is running and its database cannot be reached
- **WHEN** a tool requests the liveness check
- **THEN** the API answers with status 200

### Requirement: The API reports whether it can serve requests
The API SHALL answer a readiness check successfully only when it can query its database.

#### Scenario: The database is available
- **GIVEN** the API is running and connected to its database
- **WHEN** a tool requests the readiness check
- **THEN** the API answers with status 200

#### Scenario: The database stops and returns
- **GIVEN** the API is running and its database has stopped
- **WHEN** a tool requests the readiness check
- **THEN** the API answers with status 503
- **AND** it answers with status 200 again after the database returns, without a restart

#### Scenario: The database stops answering
- **GIVEN** the API is running and its database keeps the connection open but no longer answers
- **WHEN** a tool requests the readiness check
- **THEN** the API stops waiting after its time limit and answers with status 503
- **AND** it answers with status 200 again after the database returns, without a restart

### Requirement: Health answers reveal no internal details
Health answers MUST NOT contain addresses, credentials, versions or error messages from internal services.

#### Scenario: A failing check
- **GIVEN** the database refuses the connection
- **WHEN** a tool requests the readiness check
- **THEN** the answer says only that the service is unavailable

### Requirement: The API refuses to start with invalid configuration
The API SHALL stop at startup when a required setting is missing or invalid. It MUST name each invalid setting and MUST NOT print its value.

#### Scenario: An invalid database address
- **GIVEN** the database setting is not a valid address
- **WHEN** an operator starts the API
- **THEN** the API stops with an error that names the setting
- **AND** the error does not contain the value that was given
