
import { } from 'dotenv/config';
import server from './app.js';
import connectToDB from './config/DBConnect.js';
const PORT = process.env.PORT || 5001;

  
server.listen(PORT, async() => {
    await connectToDB();
    console.log(`App is running at http:localhost:${PORT}`);
});