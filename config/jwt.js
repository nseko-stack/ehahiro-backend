const jwt = require('jsonwebtoken');
const secret = process.env.JWT_SECRET;

if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters');
}

const issuer = 'ehahiro-backend';
const audience = 'ehahiro-client';

const signSession = (userId) => jwt.sign(
    { id: userId },
    secret,
    {
        algorithm: 'HS256',
        audience,
        expiresIn: '1h',
        issuer
    }
);

const verifySession = (token) => jwt.verify(token, secret, {
    algorithms: ['HS256'],
    audience,
    issuer
});

module.exports = { signSession, verifySession };
