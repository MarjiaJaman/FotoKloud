"use strict";

const sequelize = require("../config/database");

// Import all model factory functions
const UserModel = require("./User");

// Initialise models by passing the sequelize instance
const User = UserModel(sequelize);

const models = { User };

// Set up associations after all models are loaded
Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

module.exports = { sequelize, ...models };
