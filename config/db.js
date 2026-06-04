const mongoose=require('mongoose')

const connection=mongoose.connect(process.env.URL).then
    (()=> {
        console.log('connected to db')
    })
    .catch((err)=> {
        console.log(err)
    })
module.exports=connection