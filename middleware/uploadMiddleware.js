import multer from 'multer';

export function handleMulterError(err, req, res, next) {
	if (err instanceof multer.MulterError || err.message.includes('Only images')) {
		req.flash('error', err.message);
		return res.redirect('/profile');
	}
	next(err);
}
