const cookie = require("cookie");

const jwtService = require("../services/jwtService");

function verify(req, res, next) {
    let tokenEncoded, tokenDecoded, userIdentifier;

    try {
        const cookies = cookie.parse(req.headers.cookie)
        tokenEncoded = cookies.auth_token;
    } catch (error) {
        return res.status(401).json({ error: 'Token missing' });
    }

    try {
        tokenDecoded = jwtService.verify(tokenEncoded);
    } catch (error) {
        return res.status(401).json({ error: 'Token unauthorized' });
    }

    try {
        userIdentifier = jwtService.getSubject(tokenEncoded);
    } catch (error) {
        return res.status(401).json({ error: 'Token invalid' });
    }

    // Add user identifier to the request for later use
    req.userIdentifier = userIdentifier;

    return next();
}

module.exports = verify;
