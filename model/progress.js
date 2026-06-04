const mongoose=require('mongoose')

const progressSchema=new mongoose.Schema({
    userid: {
        type: String,required: true,
    },
    weight: {
        type: Number,required: true,
    },
    date: {
        type: Date,default: Date.now,
    }   
})

const progress = mongoose.model('progress',progressSchema)

module.exports=progress