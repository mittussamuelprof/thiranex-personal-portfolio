const express = require('express');
const configure = require('./configure');
const createPool = require('./database');

// Vercel imports this module once per warm instance. Only local.js binds a port.
const app = express();
configure(app, createPool());
module.exports = app;
