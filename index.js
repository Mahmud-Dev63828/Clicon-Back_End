const { app } = require('./src/app');
const { connectDatabase } = require('./src/database/db')
const chalk = require('chalk');

require('dotenv').config()

connectDatabase().then(()=>{
app.listen(process.env.PORT || 4000, ()=>{
    console.log(chalk.bgGreen(`server running on http://localhost:${process.env.PORT}`));
    
})
}).catch((error)=>{
  console.log(chalk.bgRed('Database Connection Failed', error));
    
})