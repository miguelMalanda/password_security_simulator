-Password Security Simulator

An interactive, web-based educational tool that demonstrates how modern password storage defenses—such as cryptographic salting and iterative hashing—protect against dictionary and brute-force attacks.

Built entirely with Vanilla JavaScript and the browser's native Web Crypto API, all hashing and cracking simulations run locally in real time without external dependencies.

-Features


1. Password Hashing & Defenses

SHA-256 Hashing: Calculates real-time SHA-256 hashes using crypto.subtle.digest.

Cryptographic Salting: Generates a 16-byte random salt via crypto.getRandomValues() and appends it to the password to neutralize precomputed dictionary attacks and hide identical passwords.

Iterative Hashing (Key Stretching): Applies 1,000 rounds of SHA-256 hashing to intentionally slow down cracking attempts and demonstrate resistance against real-time brute-force attacks.

Visual Status Indicators: Dynamic UI badges (+ Salt, x1000) and color-coded feedback showing active security layers.


2. Attack Simulator

Dictionary Attack: Tests the hash against an internal wordlist (dictionary.js) containing 500+ commonly leaked passwords, keyboard patterns, years, and common English, Spanish, and Croatian names.

Brute-Force Attack (Backtracking): Uses an asynchronous recursive backtracking algorithm to test alphanumeric combinations (a-z, 0-9) up to 6 characters long.

20-Second Timeout Mechanism: Automatically aborts brute-force runs after 20 seconds to keep the browser responsive while displaying the number of tested combinations and elapsed time.

Contextual Security Feedback: Explains why a password was cracked or why it resisted, highlighting remaining vulnerabilities (e.g., using Salt without Iterative Hashing, or vice versa).


3. Tech Stack

  -HTML5

  -CSS3 (Flexbox layout, responsive result containers)

  -Vanilla JavaScript (ES6+)

  -Web Crypto API (SubtleCrypto & getRandomValues)
