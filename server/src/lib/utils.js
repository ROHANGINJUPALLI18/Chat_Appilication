import jwt from 'jsonwebtoken';
export const generateJWT = (userId,res) => {
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie("jwt", token,{
        maxAge: 7*24*60*60*1000, // 7 days
        // JavaScript cannot access this cookie Protects against XSS attacks
        httpOnly: true, 
        // prevents the cookie from being sent in cross-site requests Protects against CSRF attacks
        sameSite: "strict",
        // ensures the cookie is only sent over HTTPS in production
        secure:process.env.NODE_ENV !== "development",
    });
    return token;
};