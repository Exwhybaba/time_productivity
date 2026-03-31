const express = require('express');
const connectDB = require('./config/db');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());



// Routes
app.use('/api/schedule', require('./routes/schedule'));
app.use('/api/programming-plan', require('./routes/programmingPlan'));
app.use('/api/seed', require('./routes/seed'));
app.use('/api/progress', require('./routes/progress'));

// Root endpoint
app.get('/', (req, res) => {
	res.send('Daily Schedule API is running');
});

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
