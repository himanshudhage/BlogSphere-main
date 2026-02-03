const express = require("express")
const mongoose = require('mongoose')
const cors = require("cors")
const cookieParser = require('cookie-parser')
const userRoutes = require('./routes/user.route')
const postRoutes = require('./routes/post.route')
const aiRoutes = require('./routes/ai.route')
const config = require('./config');

const app = express()
app.use(express.json())
app.use(cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}))
app.use(cookieParser())

app.use(express.static('Public'))

app.use('/Images', express.static('Public/Images'))

mongoose.connect(config.mongodbUri); 

// Routes
app.use('/', userRoutes)
app.use('/', postRoutes)
app.use('/', aiRoutes)

app.listen(config.port, () => {
    console.log(`Server is Running on port ${config.port}`)
})
  