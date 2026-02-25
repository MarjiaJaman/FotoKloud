"use strict";

const app = require("./app");
const { sequelize } = require("./models");

const PORT = process.env.PORT || 9000;

sequelize
  .authenticate()
  .then(() => {
    console.log("Database connection established");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Unable to connect to database:", err);
    process.exit(1);
  });
