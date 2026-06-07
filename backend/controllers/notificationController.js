const Notification = require('../models/Notification');
const { formatMongooseError } = require('../utils/errorResponse');

/**
 * @desc    Get the logged-in user's notifications (newest first)
 * @route   GET /api/notifications
 * @access  Authenticated
 */
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const unread = notifications.filter((n) => !n.isRead).length;
    return res.status(200).json({ count: notifications.length, unread, notifications });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Mark a single notification as read
 * @route   PUT /api/notifications/:id/read
 * @access  Authenticated (owner only)
 */
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    if (String(notification.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your notification' });
    }

    notification.isRead = true;
    await notification.save();
    return res.status(200).json({ notification });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Mark all of the user's notifications as read
 * @route   PUT /api/notifications/read-all
 * @access  Authenticated
 */
const markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );
    return res.status(200).json({ message: 'All notifications marked as read', modified: result.modifiedCount });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
