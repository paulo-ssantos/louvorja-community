# Spec Delta

## Purpose

Lets visitors read the website in Brazilian Portuguese or Spanish, and keeps every shared link in the language it was shared in.

## ADDED Requirements

### Requirement: Each language has its own address
The website SHALL serve Brazilian Portuguese at addresses without a prefix and Spanish at the same addresses under `/es`.

#### Scenario: Opening the home page
- **WHEN** a visitor opens `/`
- **THEN** the page is in Brazilian Portuguese

#### Scenario: Opening the Spanish home page
- **WHEN** a visitor opens `/es`
- **THEN** the page is in Spanish

### Requirement: The address decides the language
The website MUST NOT redirect or change language because of the visitor's browser settings.

#### Scenario: A Spanish browser opens a Portuguese link
- **GIVEN** a visitor whose browser prefers Spanish
- **WHEN** they open `/`
- **THEN** the page is in Brazilian Portuguese, without a redirect

### Requirement: Visitors can switch language
Every page SHALL offer a link to the same page in the other language.

#### Scenario: Switching from Portuguese to Spanish
- **GIVEN** a visitor on `/`
- **WHEN** they follow the link to Spanish
- **THEN** they arrive at `/es`

### Requirement: Pages are readable without JavaScript
The website SHALL send the page's text and declared language in the first response, to visitors without an account.

#### Scenario: JavaScript is disabled
- **GIVEN** a visitor without an account and with JavaScript disabled
- **WHEN** they open `/es`
- **THEN** they can read the Spanish text and follow its links
- **AND** the page declares Spanish as its language

### Requirement: Missing pages answer in the address's language
The website SHALL answer an unknown address with status 404 and a translated message.

#### Scenario: An unknown Spanish address
- **WHEN** a visitor opens an address under `/es` that does not exist
- **THEN** the website answers with status 404
- **AND** the message is in Spanish, and the page declares Spanish as its language
