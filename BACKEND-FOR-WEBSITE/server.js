import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import bookingRoute from './routes/bookingRoute.js'
import authRoute from './routes/authRoute.js'
import serviceRoute from './routes/serviceRoute.js'

const app = express()

const port = process.env.PORT || 8000

app.use(express.json())
app.use(cookieParser())

// Mount backend API routes under /api
app.use('/api/booking', bookingRoute)
app.use('/api/auth', authRoute)
app.use('/api/services', serviceRoute)

const server = app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})