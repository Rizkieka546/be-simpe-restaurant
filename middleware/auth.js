import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ message: 'No token, Authorization denied' })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'vaYUfcQ+DaL5Bv7gtV4leIukeTDbYMDCEk2Svu6HbGJ2uufKZ2I/jNozbCF9UYrEIfIFoiSEskwlSrDbhiMxVw==');
        const user = await User.findById(decoded.userId).select('-password');

        if (!user) {
            return res.status(401).json({ message: 'Token is not invalid' })
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not invalid' })
    }
};

export const authorize = (...roles) => {
    return (req, res, next) => {
        if(!roles.includes(req.user.role)){
            return res.status(403).json({
                message: `User role ${req.user.role} is not authorized to access this route`
            });
        }
        next();
    }
}