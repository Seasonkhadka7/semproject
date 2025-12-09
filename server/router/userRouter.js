import express from 'express';
import { confirm, editUser, getProfile, getUserDetails, login, logout, removeUser, setPassword, signup } from '../controllers/userController.js';
const userRoutes = express.Router();

userRoutes.post('/signup', signup);
userRoutes.post('/login', login);

// List users (admin)
userRoutes.get('/users', getUserDetails);

// Edit user (body: { fullName, mobile, userId })
userRoutes.put('/edit', editUser);

// Delete (soft) user by id
userRoutes.delete('/:userId', removeUser);

userRoutes.get('/logout', logout);

export default userRoutes;

