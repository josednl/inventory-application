import { body, validationResult } from 'express-validator';
import { findUserById, updateUser, deleteUser, findUserByUsername, findUserByEmail } from '../db/models/userModel.js';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'avatars');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`)
    }
});

export const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images (JPEG, JPG, PNG, GIF) are allowed.'));
    },
    limits: { fileSize: 2 * 1024 * 1024 }
});

export const getProfile = async (req, res, next) => {
	try {
		const user = await findUserById(req.user.id);
		if (!user) {
			return res.redirect('/logout');
		}
		res.render('profile', { user: user, messages: { success: [], error: [] } });
	} catch (error) {
		return next(error);
	}
};

export const validateProfileUpdate = [
	body('username')
		.trim()
		.isLength({ min: 3, max: 60 })
		.withMessage('Username must be between 3 and 60 characters'),
	body('email')
        .optional({ checkFalsy: true })
        .isEmail()
        .withMessage('Please enter a valid email address.'),
	body('new_password')
		.optional({ checkFalsy: true })
		.isLength({ min: 8 })
		.withMessage('Password must be at least 8 characters long.'),
	body('confirm_password').custom((value, { req }) => {
		if (req.body.new_password && value !== req.body.new_password) {
			throw new Error('New passwords do not match.');
		}
		return true;
	}),
	body('bio')
		.optional()
		.trim()
		.isLength({ max: 500 })
		.withMessage('Bio cannot exceed 500 characters.'),
];

export const updateProfile = async (req, res, next) => {
    upload.single('avatar')(req, res, async (err) => {
        if (err) {
            return res.render('profile', { user: req.user, messages: { success: [], error: [{ msg: err.message}] } });
        }
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('profile', { 
                user: req.user,
                messages: { success: [], error: [
                    errors.array()
                ] }
            });
        }
    
        try {
            const { username, email, new_password, bio, remove_avatar } = req.body;
            const userId = req.user.id;
    
            if (username && username !== req.user.username) {
                const existingUsername = await findUserByUsername(username);
                if (existingUsername) {
                    return res.render('profile', { user: req.user, 
                       messages: { success: [], error: [{ msg: 'Username already taken.' }] } });
                }
            }
            
            if (email && email !== req.user.email) {
                const existingEmail = await findUserByEmail(email);
                if (existingEmail) {
                    return res.render('profile', { user: req.user, messages: { success: [], error: [{ msg: 'Email already in use.' }] } });
                }
            }
            
            let password_hash = null;
            if (new_password) {
                const saltRounds = 10;
                password_hash = await bcrypt.hash(new_password, saltRounds);
            }
            
            let avatar_url = req.user.avatar_url; 
            if (remove_avatar === 'true' && req.user.avatar_url) {
                const oldAvatarPath = path.join(process.cwd(), 'public', req.user.avatar_url);
                fs.unlink(oldAvatarPath, (unlinkErr) => {
                    if (unlinkErr && unlinkErr.code !== 'ENOENT') {
                        console.error('Error deleting previous avatar:', unlinkErr);
                    }
                });
                avatar_url = null;
            } else if (req.file) {
                if (req.user.avatar_url) {
                    const oldAvatarPath = path.join(process.cwd(), 'public', req.user.avatar_url);
                    fs.unlink(oldAvatarPath, (err) => {
                        if (err) {
                            console.error('Error deleting previous avatar:', err);
                        }
                    });
                }

                const uploadPath = path.join(process.cwd(), 'public', 'uploads', 'avatars');
                
                if (!fs.existsSync(uploadPath)) {
                    fs.mkdirSync(uploadPath, { recursive: true });
                }

                const filename = `${userId}-${Date.now()}${path.extname(req.file.originalname)}`;
                const filePath = path.join(uploadPath, filename);
                fs.writeFileSync(filePath, req.file.buffer); 
                
                avatar_url = `/uploads/avatars/${filename}`;
            }
            
            const updatedData = {};
            if (username) updatedData.username = username;
            if (email) updatedData.email = email;
            if (password_hash) updatedData.password_hash = password_hash;
            if (avatar_url) updatedData.avatar_url = avatar_url;
            if (bio) updatedData.bio = bio;
            updatedData.avatar_url = avatar_url;
    
            const updatedUser = await updateUser(userId, updatedData);
            
            req.user = updatedUser;
            res.render('profile', { user: req.user, messages: { success: [{ msg: 'Profile updated successfully!' }], error: [] } });
        } catch (error) {
            return next(error);
        }
    });
};

export const deleteAccount = async (req, res, next) => {
    try {
        const userId = req.user.id;

        await deleteUser(userId);
        req.logout((err) => {
            if (err) {
                return next(err);
            }
            res.redirect('/');
        });
    } catch (error) {
        console.error('Error deleting account:', error);
        return next(error);
    }
}
