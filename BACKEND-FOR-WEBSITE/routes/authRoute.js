import express from 'express'
import authController from '../controllers/authController.js'
import bookingMiddleware from '../Middleware/bookingMidlleware.js' // It has a typo in filename but we keep it

const router = express.Router()

router.post('/register', authController.register)
router.post('/login', authController.login)
router.post('/logout', authController.logout)
router.get('/me', bookingMiddleware, authController.getMe)

export default router
