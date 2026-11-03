import jwt from 'jsonwebtoken'

const generateToken = (userId , res) => {
    const payload = { id: userId }
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' })
    // for the security purpose, we are setting the token in a cookie with httpOnly flag, so that it cannot be accessed by client-side scripts
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict', // `strict` is the most secure option, but you can use `lax` if you need to support cross-site requests
        maxAge: 60 * 60 * 1000 * 24 // 1 day
    }) // Set the token in a cookie
    return token
}


export default generateToken