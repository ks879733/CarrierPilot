import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
// doten.config()

const port = process.env.PORT || 7000

const startServer = () => {
  try {
    app.listen(port, async()=>{
      console.log(`Server is running on port number ${port}`)
      await connectDB()
    })
  } catch (error) {
    console.error("Server Error:", error.message);
    process.exit(1);
  }
}

startServer()