const express = require('express');


const authRoute = require('./src/routes/auth.route');
const taskRoute = require('./src/routes/task.route');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Task Manager running ...')
});

app.use('/api/auth', authRoute);
app.use('/api/task', taskRoute);

app.use((req, res) => {
    res.status(404).json({error: 'Route not found'
    });
});


app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error : 'Something went wrong'
    });
});






module.exports = app;