

const {MongoClient} = require("mongodb");
const express = require("express");
const session = require("express-session");
const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded());

const mongoClient = new MongoClient("mongodb://localhost:27017");
app.set("view engine", "ejs");

const sessionConfiguration = {
    secret: "fdvevbvve",
};

app.use(session(sessionConfiguration));




function checkAuth(req,res,next)
{
    if(req.session.isAuthenticated)
    {
        next();
    }
    else{
        res.send("you are unathenticated");
    }
};


app.get("/dashboard",checkAuth,(req,res)=>{
    res.render("Dashboard",{username: req.session.user.username});

});

app.get("/logout",(req,res)=>{
    req.session.destroy();
    res.send({massage: "session is destroyed"});
});

app.post("/signup",async (req,res)=>{
    const username = req.body.username;
    const password = req.body.password;
    await mongoClient.db("Employees").collection("Student").insertOne({
        username: username,
        password: password,
    });
    res.redirect("/login.html");
});

app.post("/login", async(req,res)=>{
    const username = req.body.username;
    const password = req.body.password;
    const user = await mongoClient.db("Employees").collection("Student").findOne({
        username: username,
    });
    if(user == null)
    {
        res.send("Invalid User");
        return;
    }
    if(user.password === password)
    {
        req.session.isAuthenticated = true;
        req.session.user = user;
        res.redirect("/dashboard");
    }
    else{
        res.send("Invalid password");
    }
});


async function init() {
    console.log("connecting...");
    await mongoClient.connect();
    console.log("connected");
    app.listen(port,()=>{
        console.log(`server is running ${port}`)
    })
};

init();