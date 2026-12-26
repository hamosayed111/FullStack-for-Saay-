import express from 'express'
import {registerSchema, loginSchema} from '../Validators/authValidate.js'
import {registerController , loginController} from '../controllers/authController.js'
import {registerSchema, loginSchema} from '../Validators/authValidate.js'
import {validateRequest} from '../Middleware/validateRequest.js'


const router = express.Router()
router.post('/auth/register' ,validateRequest(registerSchema) , registerController)

router.post('/auth/login' , validateRequest(loginSchema) , loginController)



export default router


