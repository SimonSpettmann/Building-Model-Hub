const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// Define the base directory for secrets
const secretsDir = path.join(__dirname, '../../secrets');
const privateKeyPath = path.join(secretsDir, 'private-key.pem');
const publicKeyPath = path.join(secretsDir, 'public-key.pem');

// Function to load the private key
function loadPrivateKey() {
  try {
    return fs.readFileSync(privateKeyPath, 'utf8');
  } catch (error) {
    throw new Error(`Failed to load private key: ${error.message}`);
  }
}

// Function to load the public key
function loadPublicKey() {
  try {
    return fs.readFileSync(publicKeyPath, 'utf8');
  } catch (error) {
    throw new Error(`Failed to load public key: ${error.message}`);
  }
}

const jwtService = {
  algorithm: 'ES256',

  /**
   * Generates a JWT for a given payload.
   * @param {Object} subject - The subject of the token.
   * @returns {string} - The signed JWT.
   */
  sign(subject) {
    // Token claims
    const payload = {
      sub: subject,
      iss: `api.${process.env.SERVICE_DOMAIN}`,
      jti: uuidv4(),
    };

    // Private key
    const privateKey = loadPrivateKey();
  
    // Token options
    const options = {
      algorithm: jwtService.algorithm,
      expiresIn: '24h',
    };
  
    // Generate and return the signed token
    return jwt.sign(payload, privateKey, options);
  },

  /**
   * Verifies a JWT and returns the decoded payload.
   * @param {string} token - The JWT to verify.
   * @returns {Object} - The decoded token (if valid).
   */
  verify(token) {
    // Public key
    const publicKey = loadPublicKey();

    // Token options
    const options = {
      algorithms: [jwtService.algorithm]
    };

    return jwt.verify(token, publicKey, options);
  },

  /**
   * Decodes a JWT without verifying.
   * @param {string} token - The JWT to decode.
   * @returns {Object} - The decoded token payload.
   */
  decode(token) {
    return jwt.decode(token);
  },

  /**
   * Decodes a JWT and returns the subject.
   * @param {string} token - The JWT to decode.
   * @returns {string} - The decoded token payload subject.
   */
  getSubject(token) {
    const payload = jwtService.decode(token);
    return payload.sub;
  }
};

module.exports = jwtService;
