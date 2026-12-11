const bcrypt = require('bcryptjs');

const PASSWORD_MIN_LENGTH = 12;
const PASSWORD_MAX_BYTES = 72;

const isValidPassword = (password) => (
    typeof password === 'string'
    && password.length >= PASSWORD_MIN_LENGTH
    && Buffer.byteLength(password, 'utf8') <= PASSWORD_MAX_BYTES
);

const hashPassword = (password) => bcrypt.hash(password, 12);

module.exports = {
    isValidPassword,
    hashPassword,
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_BYTES
};
