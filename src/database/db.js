const chalk = require('chalk');
const mongoose = require('mongoose')
require('dotenv').config()
exports.connectDatabase = async ()=>{
    try {
    const dbInfo =   await mongoose.connect(`${process.env.MONGODB_URL}/mern2404`) 
    console.log(chalk.bgBlueBright(`Database Connected Succesfull ${dbInfo.connection.host}`));
    
    } catch (error) {
        console.log(chalk.bgRed('Database Connection Failed', error));
        
    }
}