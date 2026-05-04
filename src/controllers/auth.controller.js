const userModel = require('../models/user.model');
const foodPartnerModel = require('../models/foodPartner.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


async function registerUser(req, res) {
    try {
    console.log(req.body);
    const {fullName, email, password} = req.body;

    const isUserAlreadyExists = await userModel.findOne({email});

    if(isUserAlreadyExists){
        return res.status(400).json({
            message: "User Already Exists",
            status: false,
        })
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = userModel.create({
        fullName,
        email,
        password: hashedPassword
    });

    const token = jwt.sign({
        id: user._id,
    }, process.env.JWT_SECRET, { expiresIn: '1d'});

    res.cookie("token", token);

    res.status(201).json({
        message: 'User Registered Successfully',
        user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
        }
    });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Internal Server Error",
            status: false,
        });
    }
}

async function loginUser(req, res) {
    
    const {email, password} = req.body;

    const user = await userModel.findOne({
        email,
    });

    if(!user){
        return res.status(400).json({
            messsage: "Invalid email or password",
            status: false,
        })
    }

    const isPasswordMatched = await bcrypt.compare(password, user.password);

    if(!isPasswordMatched){
        return res.status(400).json({
            message: "Invalid email or password",
            status: false,
        });
    }

    const token = jwt.sign({
        id: user._id,
    }, process.env.JWT_SECRET, { expiresIn: '1d'});

    res.cookie("token", token);

    res.status(200).json({
        message: "User Logged In Successfully",
        user: {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
        }
    })
}

async function logoutUser(req, res) {
    res.clearCookie("token");
    res.status(200).json({
        message: "User Logged Out Successfuly",
        status: true,
    })
}

async function registerFoodPartner(req, res) {
    const {fullName, email, password} = req.body;

    const isFoodPartnerAlreadyExists = await foodPartnerModel.findOne({email});

    if(isFoodPartnerAlreadyExists){
        return res.status(400).json({
            message: "Food Partner Already Exists",
            status: false,
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const foodPartner = foodPartnerModel.create({
        fullName, 
        email, 
        password: hashedPassword,
    });

    const token = jwt.sign({
        id: foodPartner._id,
    }, process.env.JWT_SECRET);

    res.cookie("token");

    res.status(201).json({
        message: "Food Partner registered successfully",
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name
        }
    })

}

async function loginFoodPartner(req, res) {

    const {email, password} = req.body;

    const foodPartner = await foodPartnerModel.findOne({email});

    if(!foodPartner){
        return res.status(400).json({
            message: "Invalid email or password",
            status: false,
        });
    }

    const isPasswordMatched = await bcrypt.compare(password, foodPartner.password);

    if(!isPasswordMatched){
        return res.status(400).json({
            message: "Invalid email or password",
            status: false
        });
    }

    const token = jwt.sign({
        id: foodPartner._id,
    }, process.env.JWT_SECRET);

    res.cookie("token");

    res.status(201).json({
        message: "Food Partner logged in successfully",
        status: true,
        foodPartner: {
            _id: foodPartner._id,
            email: foodPartner.email,
            name: foodPartner.name,
        }
    })
}

async function logoutFoodPartner(req, res) {
    res.clearCookie("token");
    res.status(201).json({
        message: "Food partner logged out successfully",
        status: true
    });
}

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    registerFoodPartner,
    loginFoodPartner,
    logoutFoodPartner,
}