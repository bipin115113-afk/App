
const express = require('express');
const router = express.Router();
const User = require('../Model/user');
const jwt = require('jsonwebtoken');

const setTokenCookie = (res, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 60 * 60 * 1000
    });
};

const clearTokenCookie = (res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    });
};

//signup
router.post('/signup', async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const user = await User.create({ username, email, password });
        res.status(201).json({
            message: 'User created successfully',
            user: { id: user._id, username: user.username, email: user.email }
        });
    }
    catch (error) {
        next(error);
    }
});

//login
router.post('/login', async (req, res, next) => {
    try {
        const { identifier, password } = req.body;
        const user = await User.findOne({
            $or: [{ username: identifier }, { email: identifier }]
        });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = jwt.sign({
            id: user._id, email: user.email, username: user.username
        }, process.env.JWT_SECRET, { expiresIn: '1h' });
        setTokenCookie(res, token);
        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    }
    catch (error) {
        next(error);
    }
});

router.get('/me', require('../middleware/auth'), (req, res) => {
    res.json({ user: { id: req.user.id, username: req.user.username, email: req.user.email } });
});

router.post('/logout', (req, res) => {
    clearTokenCookie(res);
    res.status(204).send();
});

module.exports = router;
