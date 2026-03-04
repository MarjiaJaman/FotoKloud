"use strict";

const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class AlbumShare extends Model {
    static associate(models) {
      AlbumShare.belongsTo(models.Album, { foreignKey: "album_id" });
      AlbumShare.belongsTo(models.User,  { as: "sharedBy",   foreignKey: "shared_by_user_id" });
      AlbumShare.belongsTo(models.User,  { as: "sharedWith", foreignKey: "shared_with_user_id" });
    }
  }

  AlbumShare.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      album_id:             { type: DataTypes.INTEGER, allowNull: false },
      shared_by_user_id:    { type: DataTypes.INTEGER, allowNull: false },
      shared_with_user_id:  { type: DataTypes.INTEGER, allowNull: false },
      permission: {
        type:         DataTypes.ENUM("view", "edit"),
        allowNull:    false,
        defaultValue: "view",
      },
    },
    {
      sequelize,
      modelName: "AlbumShare",
      tableName: "album_shares",
      timestamps:  true,
      createdAt:   "created_at",
      updatedAt:   false,
      indexes: [
        { unique: true, fields: ["album_id", "shared_with_user_id"] },
      ],
    }
  );

  return AlbumShare;
};
