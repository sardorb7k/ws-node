const bcrypt = require("bcrypt");
const { User } = require("../models");

const SALT_ROUNDS = 10;

exports.showRegister = (req, res) => {
  res.render("auth/register", {
    title: "Register",
    errors: null,
    form: {},
    currentUser: req.session.user,
    showHeader: false,
    showSidebar: false,
  });
};

exports.register = async (req, res) => {
  try {
    const { username, password, image, role } = req.body;

    if (!username || !password) {
      return res.render("auth/register", {
        title: "Register",
        errors: ["All required fields must be filled"],
        form: req.body,
        currentUser: req.session.user,
        showHeader: false,
        showSidebar: false,
      });
    }

    const existing = await User.findOne({ where: { username } });
    if (existing) {
      return res.render("auth/register", {
        title: "Register",
        errors: ["Username already used"],
        form: req.body,
        currentUser: req.session.user,
        showHeader: false,
        showSidebar: false,
      });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      username,
      password: hashed,
      image: image || null,
      role: role || "user",
    });

    req.session.user = {
      id: user.id,
      username: user.username,
      image: user.image,
      role: user.role,
    };

    return res.redirect("/");
  } catch (err) {
    console.error(err);
    return res.render("auth/register", {
      title: "Register",
      errors: ["Server error"],
      form: req.body,
      currentUser: req.session.user,
      showHeader: false,
      showSidebar: false,
    });
  }
};

exports.showLogin = (req, res) => {
  res.render("auth/login", {
    title: "Login",
    errors: null,
    form: {},
    currentUser: req.session.user,
    showHeader: false,
    showSidebar: false,
  });
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.render("auth/login", {
        title: "Login",
        errors: ["Provide username and password"],
        form: req.body,
        currentUser: req.session.user,
        showHeader: false,
        showSidebar: false,
      });
    }

    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.render("auth/login", {
        title: "Login",
        errors: ["Invalid credentials"],
        form: req.body,
        currentUser: req.session.user,
        showHeader: false,
        showSidebar: false,
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render("auth/login", {
        title: "Login",
        errors: ["Invalid credentials"],
        form: req.body,
        currentUser: req.session.user,
        showHeader: false,
        showSidebar: false,
      });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      image: user.image,
      role: user.role,
    };

    return res.redirect("/");
  } catch (err) {
    console.error(err);
    return res.render("auth/login", {
      title: "Login",
      errors: ["Server error"],
      form: req.body,
      currentUser: req.session.user,
      showHeader: false,
      showSidebar: false,
    });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
};
