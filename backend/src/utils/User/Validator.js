const emailValidator = require("email-validator");

module.exports.isValidEmail = (email) => {
    return emailValidator.validate(email);
}
