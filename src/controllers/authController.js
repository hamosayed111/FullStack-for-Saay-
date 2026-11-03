import { prisma } from '../config/db.js'
import generateToken from '../utils/generateToken.js'
import bcrypt from 'bcrypt'

// the register route is used to create a new user account


const register = async (req, res) => {

    // will make it in a try-catch block

    const { name, email, password, phone } = req.body

    // check if the email already exists in the database
    try{
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
        return res.status(400).json({ message: 'Email already exists' })
    }

    // hash the password using bcrypt
    const hashedPassword = await bcrypt.hash(password, 10)

    // create a new user account
    const newUser = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            phone,
            role: 'client'
        }
    })

    // generate a token for the new user
    const token = generateToken(newUser.id, res)

    return res.status(201).json({ message: 'User created successfully' })

}catch(error){
    console.error("Register Error:", error);
    return res.status(500).json({ message: 'Internal server error' })
}
}

// the login route is used to authenticate a user
const login = async (req, res) => {
    const { email, password } = req.body
    try{
        // find the user by email, ensuring they are not soft-deleted
        const user = await prisma.user.findFirst({ where: { email, deletedAt: null } })
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        // check if the password matches
        const isPasswordCorrect = await bcrypt.compare(password, user.password)
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: 'Incorrect password' })
        }
        // generate a token for the user
        const token = generateToken(user.id, res)
        return res.status(200).json({ message: 'Login successful' })
        
    }catch(error){
        console.error("Login Error:", error);
        return res.status(500).json({ message: 'Internal server error' })
    }
}

const logout = (req, res) => {
    res.cookie('token', '', { httpOnly: true, expires: new Date(0) })
    return res.status(200).json({ message: 'Logged out successfully' })
}

const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, name: true, email: true, phone: true, role: true }
        })
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        return res.status(200).json({ user })
    } catch (error) {
        return res.status(500).json({ message: 'Internal server error' })
    }
}

export default { register, login, logout, getMe }