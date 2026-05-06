const mongoose = require('mongoose')
const Schema = mongoose.Schema //properties

const blogSchema = new Schema({
    title : {
        type :  String,  
        unique : true    
    },
    subtitle : {
        type : String
    },
    description : {
        type : String
    },
     image : {
        type : String
     }
}, { timestamps: true })
//method
const Blog = mongoose.model('Blog',blogSchema) //blog project
module.exports = Blog //export 