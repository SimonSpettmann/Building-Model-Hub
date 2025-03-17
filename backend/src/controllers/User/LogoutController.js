module.exports.logout = async (req, res) => {
    res.cookie('auth_token', '', {
        httpOnly: true,
        secure: true,
        sameSite: 'Strict',
        domain: `${process.env.SERVICE_DOMAIN}`,
        maxAge: 0
    });

    return res.status(200).json({ success: true });
}
