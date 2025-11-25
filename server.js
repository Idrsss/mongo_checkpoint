// this will check node_modules folder to confirm if the package imported below exist
const express = require('express');
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const mongodb = require('mongodb');

// this is the serverside
// purpose:
// - receives request from client/React application/JS
// - validate the request - data
// - stores the data in the database(mongodb)
// - returns a response to the client/React Application/JS

// first step - we have to create an instance of EXPRESS/SERVERSIDE
const express_app = express();
const PORT = 3000; // this is the SERVERSIDE PORT WHERE IT LISTENS FOR REQUEST FROM THE CLIENTSIDE

// ROUTING -- the server side sset this up
// - this helps the CLIENT/REACT-APP  to send request and receive response from SERVERSIDE/EXPRESS-APP
// - works perfectly based on specific protocols
// - CLIENT/REACT can send the following request - GET, POST/SAVE, UPDATE, DELETE
// - for the SERVERSIDE to successfully receive request and send back response to the CLIENT/REACT-APP
//       -- it must be LISTENING on a specific PORT
// - through this PORT the CLIENT-SIDE can send a direct request to the serverside throught the setup ROUTE

// good example of ROUTES -
// - /register
// - /login
// - /send-otp
// - /get-user
// NOTE - the above are called ENDPOINT in a ROUTING
// e.g - sample request from CLIENT - the URL would go like this - 
// let's say CLIENT/USER is trying to register - http://localhost:3000/register
// let's say CLIENT/USER is trying to login - http://localhost:3000/login

// NOTE: the above action is going to be a POST request because USER/CLIENT will be sending in their DATA/DETAILS

// To setup the ROUTING - for CLIENT to communicate with the SERVERSIDE

// NOTE: JSON - this is a DATA FORMAT - thta both CLIENT AND SERVERSIDE USES TO COMMUNICATE/EXCHANGE DATA
// NOTE: FOR CLIENT-SIDE AND SERVERSIDE TO BE ABLE TO EXCHANGE DATA USING THE JSON FORMAT WE HAVE TO SETUP
//  ----- SOMETHING CALLED MIDDLEWARE - e.g express.use(express.json())

express_app.use(express.json());

const mongodb_schema = new mongoose.Schema({
    password: String,
    email: String,
    name: String,
    phone: String
});

const post_schema = new mongoose.Schema({
    title: String,
    body: String,
    date: String,
    userId: String
});

const post_model = mongoose.model('post_collection', post_schema);

// CREATE THE MONGODB MODEL FROM THE ABOVE SCHEMA
// MONGODB MODEL TAKES IN TOW ARGUMENTS/VALUES - FIRST IS THE MODEL NAME AND SECOND IS THE MONGODB SCHEMA NAME
const mongodb_model = mongoose.model('server_collection', mongodb_schema);

express_app.post('/create-post', async function(request, response){
    const client_submitted_data = request.body;
    
    // data validation - to make sure all data submitted
    if (!client_submitted_data.userId){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "UserId is required"
        });
    }

    // data validation - to make sure all data submitted
    if (!client_submitted_data.title){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Title is required"
        });
    }

    // data validation - to make sure all data submitted
    if (!client_submitted_data.body){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Body is required"
        });
    }

    const post_data = await post_model.create({
        title: client_submitted_data.title,
        body: client_submitted_data.body,
        userId: client_submitted_data.userId,
        date: new Date().now // meaning grab the current date and time
    });

        // 200 - status code - indicate request is successful
    response.status(200).json({ message: "Post saved successfully!", data: post_data });
});

// a simple way to create a REGISTER ROUTE
// async - asnchronous - assymmetrical - when things are not happening at the same time
express_app.post('/register', async function(request, response){
    // for a CLIENT/REACT-APP to be able to SEND REQUEST TO THE SERVERSIDE
    // SERVERSIDE SENDS BACK A RESPONSE TO THE CLIENT/REACT-APP
    // this is where the actual LOGIC/INSTRUCTION IS CARRIED WHAT
    const client_submitted_data = request.body; 
    // NOTE: request.body makes it possible for the SERVERSIDE TO GRAB DATA SENT BY THE CLIENT SIDE

    console.log(client_submitted_data);

    // data validation - to make sure all data submitted
    if (!client_submitted_data.name){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Name is required"
        });
    }
    
    if (!client_submitted_data.email){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Email is required"
        });
    }
    
    if (!client_submitted_data.password){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Password is required"
        });
    }
   
    if (!client_submitted_data.phone){
        // 400 - status code - BAD REQUEST FROM USERS
        response.status(400).json({
            message: "Phone is required"
        });
    }

    // hash/encrypt the password before saving to database
    // for example - user types in password=kenny - the password will save as - $@$%-+_//||~@#$%^&()@(*$$&&$)
    // THE PACKAGE WE SUE FOR ENCRYPTING PASSWORD IS BCRYPTJS
    // the "await" means make sure to wait for the password to hash/encrypt first before you move to the next line of code
    const hashPassword = await bcryptjs.hash(client_submitted_data.password, 10);

    // send/save data to database - mongodb
    // NOTE: To be able to save data to database we have to first create a MONGODB SCHEMA and MONGODB MODEL
    // THEIS MONGOOSE SCHEMA AND MODEL MAKES IT POSSIBLE TO SEND REQUEST TO THE DATABASE
    // TO CREATE THE SCHEMA AND MODEL WE NEED MONGOOSE PACKAGE
    const saved_user = await mongodb_model.create({
        email: client_submitted_data.email,
        password: hashPassword,
        name: client_submitted_data.name,
        phone: client_submitted_data.phone
    });

    // 200 - status code - indicate request is successful
    response.status(200).json({ message: "Data received successfully!", data: saved_user });
});

// setup DATABASE/MONGODB CONNECTION
// NOTE: A package called MONGOOSE helps to connect to MONGODB DATABASE
// First we need to install MONGOOSE and confirm it existence in PACKAGE.JSON
mongoose.connect('mongodb://localhost:27017/sample_database')
    .then(function(){
        // moving this listen inside the MONGODB CONNECTION CALL MAKES SURE THAT DATABASE CONNECTION IS STABLE
        // FIRST BEFORE THE SERVERSIDE/EXPRESS-APP LISTENS FOR REQUEST FROM USERS
        // this ensures the SERVERSIDE KEEPS listening for request on the specified PORT coming from the CLIENT
        express_app.listen(PORT, function(error){
            if (error) {
                // if the SERVERSIDE EXPERIENCE ERROR WHILE LISTENING, PRINT IT OUT AND EXIT THE PROCESS
                // one of the issues could be - NETWORK ERROR
                console.log(error);
                process.exit(1);
            }
        
            console.log(SERVER/EXPRESS-APP now LISTENING ON ${PORT});
        });
    })
    .catch(function(error){
        if (error){
            console.log('Mongodb error', error);
            process.exit(1);
        }
    });