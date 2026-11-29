const attendanceService = require('../services/attendanceService');

const openRoom = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const result = await attendanceService.openEventRoom(eventId, req.user.id, req.user.role);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const result = await attendanceService.refreshRoomToken(eventId, req.user.id, req.user.role);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

const checkIn = async (req, res, next) => {
  try {
    const { eventId, token } = req.body;
    if (!eventId || !token) {
      return res.status(400).json({
        status: 'fail',
        message: 'Both eventId and QR token are required.',
      });
    }

    const result = await attendanceService.markAttendanceViaQR(req.user.id, eventId, token);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

const getAttendees = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const result = await attendanceService.getRoomAttendees(eventId, req.user.id, req.user.role);
    res.status(200).json({ status: 'success', data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  openRoom,
  refreshToken,
  checkIn,
  getAttendees,
};
