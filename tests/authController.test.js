import { jest } from '@jest/globals';

// 1. Define the mock logic
jest.unstable_mockModule('express-validator', () => ({
	validationResult: jest.fn(),
	body: jest.fn(() => ({
		trim: () => ({
			isLength: () => ({ withMessage: () => ({ escape: () => ({}) }) }),
		}),
		isLength: () => ({ withMessage: () => ({}) }),
		custom: () => ({}),
	})),
}));

jest.unstable_mockModule('../db/models/userModel.js', () => ({
	createUser: jest.fn(),
	findUserByUsername: jest.fn(),
}));

// Mock Express request and response objects
const mockRequest = () => {
	const req = {};
	req.body = {};
	req.flash = jest.fn();
	req.logout = jest.fn((cb) => cb());
	return req;
};

const mockResponse = () => {
	const res = {};
	res.status = jest.fn().mockReturnValue(res);
	res.json = jest.fn().mockReturnValue(res);
	res.redirect = jest.fn();
	return res;
};

const mockNext = jest.fn();

// 2. Declare the variables for the mocked imports
let validationResult;
let createUser;
let findUserByUsername;
let registerUser;
let loginUser;
let logoutUser;

describe('AuthController', () => {
	let req;
	let res;

	// 3. Import the modules inside a beforeEach block
	beforeEach(async () => {
		// The import() syntax returns a Promise
		const expressValidatorModule = await import('express-validator');
		const userModelModule = await import('../db/models/userModel.js');
		const authControllerModule = await import(
			'../controllers/authController.js'
		);

		// Assign the imported mocks to the variables
		validationResult = expressValidatorModule.validationResult;
		createUser = userModelModule.createUser;
		findUserByUsername = userModelModule.findUserByUsername;
		registerUser = authControllerModule.registerUser;
		loginUser = authControllerModule.loginUser;
		logoutUser = authControllerModule.logoutUser;

		// Reset standard mocks
		req = mockRequest();
		res = mockResponse();
		jest.clearAllMocks();
	});

	//--- Test `registerUser` function ---
	describe('registerUser', () => {
		test('should register a new user and redirect to login on success', async () => {
			// 4. Now `validationResult` is a mock function and will work as expected
			validationResult.mockReturnValue({ isEmpty: () => true });
			findUserByUsername.mockResolvedValue(null);
			createUser.mockResolvedValue({ id: 1, username: 'testuser' });

			req.body = { username: 'testuser', password: 'password123' };

			await registerUser(req, res, mockNext);

			expect(validationResult).toHaveBeenCalledWith(req);
			expect(findUserByUsername).toHaveBeenCalledWith('testuser');
			expect(createUser).toHaveBeenCalledWith('testuser', 'password123');
			expect(req.flash).toHaveBeenCalledWith(
				'success',
				'Registration successful. You can now log in.'
			);
			expect(res.redirect).toHaveBeenCalledWith('/login');
			expect(mockNext).not.toHaveBeenCalled();
		});

		test('should redirect to register if validation errors exist', async () => {
			const errors = [
				{ msg: 'Username must be at least 3 characters long.' },
			];
			validationResult.mockReturnValue({
				isEmpty: () => false,
				array: () => errors,
			});

			await registerUser(req, res, mockNext);

			expect(validationResult).toHaveBeenCalledWith(req);
			expect(req.flash).toHaveBeenCalledWith('error', errors);
			expect(res.redirect).toHaveBeenCalledWith('/register');
			expect(findUserByUsername).not.toHaveBeenCalled();
			expect(createUser).not.toHaveBeenCalled();
			expect(mockNext).not.toHaveBeenCalled();
		});

		test('should redirect to register if username is already taken', async () => {
			validationResult.mockReturnValue({ isEmpty: () => true });
			findUserByUsername.mockResolvedValue({ username: 'existinguser' });

			req.body = { username: 'existinguser', password: 'password123' };

			await registerUser(req, res, mockNext);

			expect(validationResult).toHaveBeenCalledWith(req);
			expect(findUserByUsername).toHaveBeenCalledWith('existinguser');
			expect(req.flash).toHaveBeenCalledWith('error', [
				{ msg: 'Username already taken.' },
			]);
			expect(res.redirect).toHaveBeenCalledWith('/register');
			expect(createUser).not.toHaveBeenCalled();
			expect(mockNext).not.toHaveBeenCalled();
		});

		test('should call next() if a database error occurs', async () => {
			validationResult.mockReturnValue({ isEmpty: () => true });
			findUserByUsername.mockRejectedValue(
				new Error('DB connection failed')
			);

			await registerUser(req, res, mockNext);

			expect(mockNext).toHaveBeenCalledWith(expect.any(Error));
			expect(req.flash).not.toHaveBeenCalled();
			expect(res.redirect).not.toHaveBeenCalled();
		});
	});

	//--- Test `loginUser` function ---
	describe('loginUser', () => {
		test('should redirect to dashboard on successful login', () => {
			loginUser(req, res);
			expect(res.redirect).toHaveBeenCalledWith('/dashboard');
		});
	});

	//--- Test `logoutUser` function ---
	describe('logoutUser', () => {
		test('should log the user out and redirect to home', () => {
			logoutUser(req, res, mockNext);
			expect(req.logout).toHaveBeenCalled();
			expect(res.redirect).toHaveBeenCalledWith('/');
			expect(mockNext).not.toHaveBeenCalled();
		});

		test('should call next with an error if logout fails', () => {
			const logoutError = new Error('Logout failed');
			req.logout.mockImplementationOnce((cb) => cb(logoutError));

			logoutUser(req, res, mockNext);

			expect(req.logout).toHaveBeenCalled();
			expect(mockNext).toHaveBeenCalledWith(logoutError);
			expect(res.redirect).not.toHaveBeenCalled();
		});
	});
});
