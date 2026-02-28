"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class Image extends Model {
    static associate(models) {
      Image.belongsTo(models.Album, { foreignKey: "album_id" });
      Image.belongsTo(models.User,  { foreignKey: "user_id" });
    }
  }

  Image.init(
    {
      id:        { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      album_id:  { type: DataTypes.INTEGER, allowNull: false },
      user_id:   { type: DataTypes.INTEGER, allowNull: false },
      filename:  { type: DataTypes.STRING(255), allowNull: true },
      key:       { type: DataTypes.STRING(500), allowNull: false },
      size:      { type: DataTypes.BIGINT, allowNull: true },
      mime_type: { type: DataTypes.STRING(100), allowNull: true },
    },
    {
      sequelize,
      modelName: "Image",
      tableName: "images",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    }
  );

  return Image;
};
