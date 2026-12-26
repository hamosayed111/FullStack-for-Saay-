// the html file will be thrown from the homeRoute, here is the post route
import express from 'express'
import { bookingSchema } from '../Validators/bookingValidator.js'
import { createBooking, getBookings, getUserBookings, updateBooking, deleteBooking } from '../controllers/bookingController.js'
import bookingMiddleware from '../Middleware/bookingMidlleware.js'
import { validateRequest } from '../Middleware/validateRequest.js'

const router = express.Router()

// Public route to fetch bookings for availability checking
router.get('/', getBookings)


// we will add a simple button that shows your upcoming bookings

router.get('/mybookings', bookingMiddleware, getUserBookings)
router.put('/:id', bookingMiddleware, updateBooking)
router.delete('/:id', bookingMiddleware, deleteBooking)

// Protected routes
router.use(bookingMiddleware)
router.post('/', validateRequest(bookingSchema), createBooking)


export default router