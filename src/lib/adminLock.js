// Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app



let adminLockEnabled = false;

function isAdminLockEnabled() {
  return adminLockEnabled;
}

function toggleAdminLock() {
  adminLockEnabled = !adminLockEnabled;
  return adminLockEnabled;
}

function setAdminLock(state) {
  adminLockEnabled = state;
  return adminLockEnabled;
}

module.exports = {
  isAdminLockEnabled,
  toggleAdminLock,
  setAdminLock
};

/**
 * Project: Aquin Bot Suite
 * Owner: Aquin Anil
 * Portfolio: https://v0-aquin.vercel.app
 * Maintained by Aquin Anil | Portfolio: https://v0-aquin.vercel.app
 */