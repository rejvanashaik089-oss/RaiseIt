function requireOfficialLogin(req, res, next) {

    if (
        !req.session ||
        !req.session.officialId ||
        req.session.role !== "official"
    ) {
        return res.status(401).json({
            success: false,
            loggedIn: false,
            message: "Not logged in"
        });
    }

    next();
}

module.exports = requireOfficialLogin;