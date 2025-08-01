const express = require("express");
const app = express();
const usermodel = require("./models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const path = require("path");
const cookieParser = require("cookie-parser");
const { hash } = require("crypto");
const user = require("./models/user");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());

app.get("/", function (req, res) {
  res.render("index");
});

app.post("/create", function (req, res) {
  let { username, email, password, age } = req.body;

  bcrypt.genSalt(10, (err, salt) => {
    bcrypt.hash(password, salt, async (err, hash) => {
      let createdUser = await usermodel.create({username, email, password: hash ,age, });
      let token = jwt.sign({ email }, "dcadsacacsdsdcscsdac");
      res.cookie("token", token);
      res.send(createdUser);
    });
  });
});

app.get("/login", function (req, res) {
  res.render("login");
});

app.post('/login', async function(req, res) {
    let user = await usermodel.findOne({ email: req.body.email });
    if (!user) return res.send("Invalid email or password");

    bcrypt.compare(req.body.password, user.password, function(err, result) {
        if (result) {
            let token = jwt.sign({ email: user.email }, 'dcadsacacsdsdcscsdac');
            res.cookie('token', token);
          
            res.redirect('/dashboard');  
        } else {
            
            res.send("no you cant login");
        }
    });
});

app.post("/logout", function (req, res) {
  res.cookie("token", "");
});
app.get('/dashboard', function(req, res) {
    res.send("Welcome to your dashboard!");
});

app.listen(3000);
