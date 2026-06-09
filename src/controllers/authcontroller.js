const {PrismaClient} = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();


const signup = async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({
            error : 'Username, email and password are required'
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            error : 'Password must be at least 6 characters long'
        });
    }
    try {
        const existingUser = await prisma.user.findFirst({
            where : {
              OR: [{ email }, { username }]
            }
        });
        if (existingUser) {
            return res.status(400).json({error : 'Email or username already in use'});
        }
    } catch (error) {
        console.error("Raw DB Error:", error);
        return res.status(500).json({error : 'An error occurred while checking for existing user'});
    }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data : {
                username,
                email,
                password: hashedPassword
            },
            select : {
                id : true,
                username : true,
                email : true,
                createdAt: true
            }

        }); 
        return res.status(201).json({
            message : 'User registered successfully',
            user
        });
    };
      


const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error : 'Email and password are required'
        });
    } try {
        const user = await prisma.user.findFirst({
            where : { email : req.body.email }
        });
        const passwordValid =user && await bcrypt.compare(req.body.password, user.password);

        if (!passwordValid) {
            return res.status(401).json({
                error : 'Invalid email or password'
            });
        }

        if (!user) {
            return res.status(401).json({
                error : 'Invalid email or password'
            });
        }
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.status(200).json({
            message : 'Login successful',
            token,
            user : {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        return res.status(500).json({
            error : 'An error occurred while logging in',
            details: error.message
        });
    }
};

module.exports = { signup, login};