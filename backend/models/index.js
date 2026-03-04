"use strict";

const sequelize = require("../config/database");

const UserModel       = require("./User");
const AlbumModel      = require("./Album");
const ImageModel      = require("./Image");
const AlbumShareModel = require("./AlbumShare");

const User       = UserModel(sequelize);
const Album      = AlbumModel(sequelize);
const Image      = ImageModel(sequelize);
const AlbumShare = AlbumShareModel(sequelize);

const models = { User, Album, Image, AlbumShare };

Object.values(models).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(models);
  }
});

// Add Album → AlbumShare associations here (after all models initialised)
Album.hasMany(AlbumShare, { foreignKey: "album_id", as: "shares" });
User.hasMany(AlbumShare,  { foreignKey: "shared_with_user_id", as: "receivedShares" });

module.exports = { sequelize, ...models };
