"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Album extends Model {
    static associate(models) {
      Album.belongsTo(models.User,  { foreignKey: "user_id" });
      Album.hasMany(models.Image,   { foreignKey: "album_id", as: "images" });
    }
  }

  Album.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: { notEmpty: { msg: "Album title is required" } },
      },
      cover_key: { type: DataTypes.STRING(500), allowNull: true, defaultValue: null },
    },
    {
      sequelize,
      modelName: "Album",
      tableName: "albums",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  return Album;
};
