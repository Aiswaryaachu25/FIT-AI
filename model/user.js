const mongoose=require('mongoose')

const userSchema= new mongoose.Schema({
    username: {
        type: String,required: true,
    },
    email: {
        type: String,required: true
    },
    password: {
        type: String,required: true,
    },
    weight: {
        type: Number,required: true,
    },
    height: {
        type: Number,required: true,
    },
    goal: {
        type: String,required: true, 
    }
    
})

const user = mongoose.model('user',userSchema)

module.exports = user