const SimpleWebAuthnServer = require('@simplewebauthn/server');

const rpID = `${process.env.SERVICE_DOMAIN}`;
const expectedOrigin = `https://app.${process.env.SERVICE_DOMAIN}`;

module.exports.generateChallenge = () => {
    return Math.random().toString(36).substring(2);
}

module.exports.convertChallenge = (challenge) => {
    return btoa(challenge).replaceAll('=', '');
}

module.exports.getPublicKeyCredentialCreationOptions = (challenge, userIdentifier) => {
    return {
        challenge: challenge,
        rp: { id: rpID, name: 'webauthn-app' },
        user: { id: userIdentifier, name: userIdentifier, displayName: userIdentifier },
        pubKeyCredParams: [
            { type: 'public-key', alg: -7 },
            { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
            residentKey: 'preferred',
            requireResidentKey: false,
        }
    };
}

module.exports.verifyRegistrationResponse = async (response, expectedChallenge) => {
    return await SimpleWebAuthnServer.verifyRegistrationResponse({
        response: response,
        expectedChallenge: expectedChallenge,
        expectedOrigin: expectedOrigin
    });
}

module.exports.getPublicKeyCredentialRequestOptions = (challenge, credentialIdentifier) => {
    return {
        challenge: challenge,
        rpId: rpID,
        allowCredentials: [{
            type: 'public-key',
            id: credentialIdentifier,
            transports: ['internal'],
        }],
        userVerification: 'preferred',
    };
}

module.exports.verifyAuthenticationResponse = async (response, expectedChallenge, registrationInfo) => {
    return await SimpleWebAuthnServer.verifyAuthenticationResponse({
        expectedChallenge: expectedChallenge,
        response: response,
        authenticator: registrationInfo,
        expectedRPID: rpID,
        expectedOrigin: expectedOrigin,
        requireUserVerification: false,
        credential: registrationInfo.credential
    });
}
