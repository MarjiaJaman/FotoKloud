"use strict";

const sequelize = require("../config/database");

const UserModel  = require("./User");
const AlbumModel = require("./Album");
const ImageModel = require("./Image");

const User  = UserModel(sequelize);
const Album = AlbumModel(sequelize);
const Image = ImageModel(sequelize);

const models = { User, Album, Image };

Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

module.exports = { sequelize, ...models };
