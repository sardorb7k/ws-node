const { User } = require("../models");
const path = require("path");
const fs = require("fs");

exports.showProfile = async (req, res) => {
  const user = await User.findByPk(req.session.user.id);

  res.render("profile", {
    title: "Profile",
    user,
  });
};

exports.updateProfile = async (req, res) => {
  const { username } = req.body;
  const user = await User.findByPk(req.session.user.id);

  const updateData = {};
  if (username) updateData.username = username;
  if (req.file) updateData.image = "/uploads/" + req.file.filename;

  if (req.file && user.image) {
    const oldPath = path.join(__dirname, "../public", user.image);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  await User.update(updateData, { where: { id: req.session.user.id } });

  req.session.user.username = username || user.username;
  if (req.file) req.session.user.image = updateData.image;

  res.redirect("/profile");
};
