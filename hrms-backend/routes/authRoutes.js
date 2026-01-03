import express from 'express'
import { signUp, signIn, getMe } from '../controllers/authController.js'
import { validateSignUp, validateSignIn } from '../utils/validation.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

router.post('/signup', validateSignUp, signUp)
router.post('/signin', validateSignIn, signIn)
router.get('/me', protect, getMe)

export default router

