require("dotenv").config()
const express = require("express")
const bcrypt = require("bcrypt")
const connection = require("./config/db")
const User = require("./model/user")
const Progress = require("./model/progress")
const Groq = require("groq-sdk")
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const app = express()

app.set("view engine", "ejs")
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ==================== AUTH ====================

app.get("/", (req, res) => {
    res.redirect("/login")
})

app.get("/signup", (req, res) => {
    res.render("signup")
})

app.post("/signup", async (req, res) => {
    const { username, email, password, height, weight, goal } = req.body
    const hashed = await bcrypt.hash(password, 10)
    await User.create({ username, email, password: hashed, height, weight, goal })
    res.redirect("/login")
})

app.get("/login", (req, res) => {
    res.render("login")
})

app.post("/login", async (req, res) => {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.send("No account found. <a href='/signup'>Sign up</a>")
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) return res.send("Wrong password. <a href='/login'>Try again</a>")
    res.redirect("/dashboard?user=" + user.username)
})

app.get("/logout", (req, res) => {
    res.redirect("/login")
})

// ==================== DASHBOARD ====================

app.get("/dashboard", async (req, res) => {
    const username = req.query.user
    if (!username) return res.redirect("/login")
    const user = await User.findOne({ username })
    const bmi = (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    let bmiCategory = ""
    if (bmi < 18.5) bmiCategory = "Underweight"
    else if (bmi < 25) bmiCategory = "Normal"
    else if (bmi < 30) bmiCategory = "Overweight"
    else bmiCategory = "Obese"
    res.render("dashboard", { user, bmi, bmiCategory })
})

// ==================== BMI ====================

app.get("/bmicalculator", (req, res) => {
    const username = req.query.user
    res.render("bmicalculator", { user: username, bmi: undefined, bmiCategory: undefined })
})

app.post("/bmicalculator", (req, res) => {
    const { height, weight, user } = req.body
    const bmi = (weight / ((height / 100) ** 2)).toFixed(1)
    let bmiCategory = ""
    if (bmi < 18.5) bmiCategory = "Underweight"
    else if (bmi < 25) bmiCategory = "Normal"
    else if (bmi < 30) bmiCategory = "Overweight"
    else bmiCategory = "Obese"
    res.render("bmicalculator", { user, bmi, bmiCategory })
})

// ==================== AI WORKOUT ====================

app.get("/workout", (req, res) => {
    const username = req.query.user
    res.render("workout", { user: username })
})

app.post("/workout", async (req, res) => {
    const { user } = req.body
    const userData = await User.findOne({ username: user })
    try {
         const bmi = (userData.weight / ((userData.height / 100) ** 2)).toFixed(1)
        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{
                role: "user",
                content: `Create a weekly workout plan for a person with the following details:
                    - Goal: ${userData.goal}
                    - Height: ${userData.height} cm
                    - Weight: ${userData.weight} kg
                    - BMI: ${bmi}
                    Give a complete 7 day workout plan. Be specific and practical also short and simple with emojis.`
            }]
        })
        const plan = completion.choices[0].message.content
        res.render("workout", { user, plan })
    } catch (err) {
        console.log("GROQ ERROR:", err)
        res.render("workout", { user, plan: "Error generating plan. Please try again." })
    }
})
// ==================== AI DIET ====================

app.get("/diet", (req, res) => {
    const username = req.query.user
    res.render("diet", { user: username })
})

app.post("/diet", async (req, res) => {
    const { user } = req.body
    const userData = await User.findOne({ username: user })
    try {
        const bmi = (userData.weight / ((userData.height / 100) ** 2)).toFixed(1);
        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{
                role: "user",
                content: `Create a simple daily diet plan for someone who wants to ${userData.goal}. Their BMI is ${bmi}. Include breakfast, lunch, dinner and snacks.keep it short and simple with emojis.`
                }]
        })
        const plan = completion.choices[0].message.content
        res.render("diet", { user, plan })
    } catch (err) {
        console.log("GROQ ERROR:", err)
        res.render("diet", { user, plan: "Error generating plan. Please try again." })
    }
})
// ==================== PROGRESS ====================

app.get("/progress", async (req, res) => {
    const username = req.query.user
    const records = await Progress.find({ userid: username }).sort({ date: 1 })
    const dates = records.map(r => new Date(r.date).toLocaleDateString())
    const weights = records.map(r => r.weight)
    res.render("progress", { user: username, dates, weights })
})

app.post("/progress", async (req, res) => {
    const { user, weight } = req.body
    await Progress.create({ userid: user, weight })
    res.redirect("/progress?user=" + user)
})

// ==================== WATER ====================

const waterCount = {}

app.get("/water", (req, res) => {
    const username = req.query.user
    const glasses = waterCount[username] || 0
    res.render("water", { user: username, glasses })
})

app.post("/water/add", (req, res) => {
    const { user } = req.body
    waterCount[user] = (waterCount[user] || 0) + 1
    res.redirect("/water?user=" + user)
})

app.post("/water/reset", (req, res) => {
    const { user } = req.body
    waterCount[user] = 0
    res.redirect("/water?user=" + user)
})

// ==================== START ====================

app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`)
})