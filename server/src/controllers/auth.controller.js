//for registration
import bcrypt from "bcrypt";   // hashing the passward  - bcrypt is a password-hashing library.
import { prisma } from "../config/database.js";     // access the postgrase database   - Prisma acts as a bridge between our Node.js backend and PostgreSQL.


//for login
import jwt from "jsonwebtoken";
import { success } from "zod";



//export = can use this function outside 
// const registeruser = name of function
// async = can use await in the function
// (req = data got from frontend ( clint ))
// (res = response given to the frontend )
export const registerUser = async (req, res) => {  
  try {

    // req.body ( initialize the user input ( from frontend ) to the name , email and pass variables {name:"raj"})
    const { name, email, password , phone} = req.body;  

//CASE: 0     
    // 1. Check required fields
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

//CASE: 1
    // 2. Check password length
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

//CASE: 2   
    if(!/^\d{10}$/.test(phone) ){
      return res.status(400).json({
        success: false,
        message: "Phone number must contain exactly 10 digits"
      })
    }


const existingPhone = await prisma.user.findUnique({
  where: { phone },
});

if (existingPhone) {
  return res.status(409).json({
    success: false,
    message: "Phone number is already registered",
  });
}


//CASE: 3
    // 3. Check whether email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });


    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }



    // 4. Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    
    // 5. Create user in PostgreSQL
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    // 6. Send response
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user,
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};







export const loginUser = async (req, res) => {
  try {
    // User can enter either email or phone
    const { identifier, password } = req.body;

    // 1. Check required fields
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/phone and password are required",
      });
    }

    // 2. Find user using email OR phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier },
        ],
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/phone or password",
      });
    }

    // 3. Compare password with stored hash
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/phone or password",
      });
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // 5. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
