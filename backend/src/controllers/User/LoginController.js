const passkeyService = require('../../services/passkeyService');
const User = require('../../models/UserModel');
const jwtService = require('../../services/jwtService');
const UserValidator = require('../../utils/User/Validator');

module.exports.loginStart = async (req, res) => {
    try {
        const email = req.body.username;

        if (!UserValidator.isValidEmail(email)) {
            return res.status(400).json({ error: "Invalid email" });
        }

        let user;

        try {
            user = await User.getUser(email);
        } catch (error) {
            if (error.message === "Multiple users found with the same email") {
                return res.status(500).json({ error: "An unexpected error occurred" });
            }
            return res.status(404).json({ error: error.message });
        }

        const challenge = passkeyService.generateChallenge();
        const challengeBase64 = passkeyService.convertChallenge(challenge);

        user.setExpectedChallenge(challengeBase64);
        await user.update();

        const registrationInfo = await user.getRegistrationInfo();

        const publicKeyCredentialRequestOptions =
            passkeyService.getPublicKeyCredentialRequestOptions(
                challenge, registrationInfo.credential.id
            );

        res.status(200).json(publicKeyCredentialRequestOptions);
    } catch (error) {
        return res.status(500).json({ error: "Database error", details: error.message });
    }
};

module.exports.loginFinish = async (req, res) => {
    try {
        const email = req.body.username;
        const response = req.body.data;

        if (!UserValidator.isValidEmail(email)) {
            return res.status(400).json({ error: "Invalid email" });
        }

        let user;

        try {
            user = await User.getUser(email);
        } catch (error) {
            if (error.message === "Multiple users found with the same email") {
                return res.status(500).json({ error: "An unexpected error occurred" });
            }
            return res.status(404).json({ error: error.message });
        }

        const expectedChallenge = user.getExpectedChallenge();
        const registrationInfo = user.getRegistrationInfo();

        try {
            const verification = await passkeyService.verifyAuthenticationResponse(
                response, expectedChallenge, registrationInfo
            );

            const { verified } = verification;

            if (!verified) {
                return res.status(400).json({ error: "Verification failed" });
            }

            // Generate a JWT with the user identifier as subject
            const userIdentifier = user.getUserIdentifier();
            const token = jwtService.sign(userIdentifier);

            // Send the JWT to the client as a httpOnly cookie
            res.cookie('auth_token', token, {
                httpOnly: true,
                secure: true,
                sameSite: 'Strict',
                domain: `${process.env.SERVICE_DOMAIN}`,
                maxAge: 24 * 60 * 60 * 1000
            });

            return res.status(200).json({ success: true, data: { userIdentifier } });
        } catch (error) {
            return res.status(400).json({ error: "Verification failed", details: error.message });
        } finally {
            await user.clearExpectedChallenge();
            await user.update();
        }
    } catch (error) {
        return res.status(500).json({ error: "Internal server error", details: error.message });
    }
};
