const Notification = require('../models/Notification');
const User = require('../models/User');
const sendEmail = require('./sendEmail');

/**
 * Create an in-app notification for a user and (best-effort) send a matching email.
 * Never throws — notification/email failures must not break the triggering request.
 *
 * @param {Object}  opts
 * @param {String}  opts.userId   - target User id
 * @param {String}  opts.type     - 'appointment' | 'prescription' | 'followup' | 'reminder' | 'system'
 * @param {String}  opts.message  - human-readable message
 * @param {Boolean} [opts.email=true] - also send an email
 */
const notify = async ({ userId, type = 'system', message, email = true }) => {
  try {
    const notification = await Notification.create({ userId, type, message });

    if (email) {
      const user = await User.findById(userId).select('email name');
      if (user?.email) {
        await sendEmail({
          to: user.email,
          subject: `HealthLink — ${type.charAt(0).toUpperCase() + type.slice(1)} update`,
          text: message,
        });
      }
    }

    return notification;
  } catch (error) {
    console.error('notify() failed:', error.message);
    return null;
  }
};

module.exports = notify;
