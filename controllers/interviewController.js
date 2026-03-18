const InterviewService = require('../services/interviewService');
const Application = require('../models/application');
const Employer = require('../models/employer');

const InterviewController = {
  /**
   * POST /api/interviews
   * Tạo lịch phỏng vấn mới (chỉ nhà tuyển dụng)
   */
  async createInterview(req, res) {
    try {
      if (!req.session || !req.session.user || req.session.user.role !== 'recruiter') {
        return res.status(403).json({
          success: false,
          message: 'Chỉ nhà tuyển dụng mới có quyền tạo lịch phỏng vấn'
        });
      }

      const userId = req.session.user.id;
      const { applicationId, jobId, candidateId, interviewDate, interviewType, location, meetingLink, duration, notes } = req.body;

      // Validate
      if (!jobId || !candidateId || !interviewDate) {
        return res.status(400).json({
          success: false,
          message: 'Thiếu thông tin bắt buộc: jobId, candidateId, interviewDate'
        });
      }

      // Lấy EmployerID từ userId
      const employer = await Employer.findOne({ where: { UserID: userId } });
      if (!employer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy thông tin nhà tuyển dụng'
        });
      }

      const interviewData = {
        ApplicationID: applicationId || null,
        JobID: jobId,
        CandidateID: candidateId,
        EmployerID: employer.ID,
        InterviewDate: new Date(interviewDate),
        InterviewType: interviewType || 'online',
        Location: location || null,
        MeetingLink: meetingLink || null,
        Duration: duration || 30,
        Notes: notes || null,
        Status: 'pending'
      };

      const interview = await InterviewService.createInterview(interviewData);

      res.status(201).json({
        success: true,
        data: interview,
        message: 'Đã tạo lịch phỏng vấn và gửi lời mời thành công'
      });
    } catch (error) {
      console.error('Error creating interview:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi khi tạo lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * GET /api/interviews/:id
   * Lấy thông tin chi tiết lịch phỏng vấn
   */
  async getInterviewById(req, res) {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập'
        });
      }

      const { id } = req.params;
      const interview = await InterviewService.getInterviewById(id);

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy lịch phỏng vấn'
        });
      }

      // Kiểm tra quyền truy cập
      const userId = req.session.user.id;
      const userRole = req.session.user.role;

      if (userRole === 'user' && interview.CandidateID !== userId) {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xem lịch phỏng vấn này'
        });
      }

      if (userRole === 'recruiter') {
        const employer = await Employer.findOne({ where: { UserID: userId } });
        if (!employer || interview.EmployerID !== employer.ID) {
          return res.status(403).json({
            success: false,
            message: 'Bạn không có quyền xem lịch phỏng vấn này'
          });
        }
      }

      res.status(200).json({
        success: true,
        data: interview
      });
    } catch (error) {
      console.error('Error getting interview:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy thông tin lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * GET /api/interviews
   * Lấy danh sách lịch phỏng vấn (theo role)
   */
  async getInterviews(req, res) {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập'
        });
      }

      const userId = req.session.user.id;
      const userRole = req.session.user.role;
      const { status, startDate, endDate, limit, offset } = req.query;

      let result;

      if (userRole === 'recruiter') {
        const employer = await Employer.findOne({ where: { UserID: userId } });
        if (!employer) {
          return res.status(404).json({
            success: false,
            message: 'Không tìm thấy thông tin nhà tuyển dụng'
          });
        }

        result = await InterviewService.getInterviewsByEmployer(employer.ID, {
          status,
          startDate,
          endDate,
          limit: limit ? parseInt(limit) : undefined,
          offset: offset ? parseInt(offset) : undefined
        });
      } else if (userRole === 'user') {
        result = await InterviewService.getInterviewsByCandidate(userId, {
          status,
          startDate,
          endDate,
          limit: limit ? parseInt(limit) : undefined,
          offset: offset ? parseInt(offset) : undefined
        });
      } else {
        return res.status(403).json({
          success: false,
          message: 'Bạn không có quyền xem lịch phỏng vấn'
        });
      }

      res.status(200).json({
        success: true,
        data: result.rows,
        count: result.count,
        pagination: {
          limit: limit ? parseInt(limit) : undefined,
          offset: offset ? parseInt(offset) : undefined
        }
      });
    } catch (error) {
      console.error('Error getting interviews:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * PUT /api/interviews/:id
   * Cập nhật lịch phỏng vấn
   */
  async updateInterview(req, res) {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập'
        });
      }

      const { id } = req.params;
      const userId = req.session.user.id;
      const userRole = req.session.user.role;

      const updateData = { ...req.body, userId };
      const updated = await InterviewService.updateInterview(id, updateData, userRole);

      res.status(200).json({
        success: true,
        data: updated,
        message: 'Đã cập nhật lịch phỏng vấn thành công'
      });
    } catch (error) {
      console.error('Error updating interview:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi khi cập nhật lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * POST /api/interviews/:id/confirm
   * Xác nhận lịch phỏng vấn (ứng viên)
   */
  async confirmInterview(req, res) {
    try {
      if (!req.session || !req.session.user || req.session.user.role !== 'user') {
        return res.status(403).json({
          success: false,
          message: 'Chỉ ứng viên mới có quyền xác nhận lịch phỏng vấn'
        });
      }

      const { id } = req.params;
      const userId = req.session.user.id;
      const { candidateNotes } = req.body;

      const confirmed = await InterviewService.confirmInterview(id, userId, candidateNotes);

      res.status(200).json({
        success: true,
        data: confirmed,
        message: 'Đã xác nhận lịch phỏng vấn thành công'
      });
    } catch (error) {
      console.error('Error confirming interview:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi khi xác nhận lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * POST /api/interviews/:id/cancel
   * Hủy lịch phỏng vấn
   */
  async cancelInterview(req, res) {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập'
        });
      }

      const { id } = req.params;
      const userId = req.session.user.id;
      const userRole = req.session.user.role;
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng cung cấp lý do hủy'
        });
      }

      const cancelled = await InterviewService.cancelInterview(id, userId, userRole, reason);

      res.status(200).json({
        success: true,
        data: cancelled,
        message: 'Đã hủy lịch phỏng vấn thành công'
      });
    } catch (error) {
      console.error('Error cancelling interview:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi khi hủy lịch phỏng vấn',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * POST /api/interviews/:id/complete
   * Đánh dấu hoàn thành (nhà tuyển dụng)
   */
  async completeInterview(req, res) {
    try {
      if (!req.session || !req.session.user || req.session.user.role !== 'recruiter') {
        return res.status(403).json({
          success: false,
          message: 'Chỉ nhà tuyển dụng mới có quyền đánh dấu hoàn thành'
        });
      }

      const { id } = req.params;
      const userId = req.session.user.id;
      const { notes } = req.body;

      const employer = await Employer.findOne({ where: { UserID: userId } });
      if (!employer) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy thông tin nhà tuyển dụng'
        });
      }

      const completed = await InterviewService.completeInterview(id, employer.ID, notes);

      res.status(200).json({
        success: true,
        data: completed,
        message: 'Đã đánh dấu hoàn thành lịch phỏng vấn'
      });
    } catch (error) {
      console.error('Error completing interview:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Lỗi khi đánh dấu hoàn thành',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * GET /api/interviews/export/:id/ical
   * Export lịch phỏng vấn dạng iCal
   */
  async exportICal(req, res) {
    try {
      if (!req.session || !req.session.user) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập'
        });
      }

      const { id } = req.params;
      const interview = await InterviewService.getInterviewById(id);

      if (!interview) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy lịch phỏng vấn'
        });
      }

      // Tạo iCal content
      const icalContent = generateICal(interview);

      res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="interview-${id}.ics"`);
      res.send(icalContent);
    } catch (error) {
      console.error('Error exporting iCal:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi xuất lịch',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

/**
 * Tạo nội dung iCal
 */
function generateICal(interview) {
  const startDate = new Date(interview.InterviewDate);
  const endDate = new Date(startDate.getTime() + (interview.Duration || 30) * 60 * 1000);

  const formatDate = (date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const escapeText = (text) => {
    if (!text) return '';
    return text.replace(/\\/g, '\\\\')
               .replace(/;/g, '\\;')
               .replace(/,/g, '\\,')
               .replace(/\n/g, '\\n');
  };

  const summary = `Phỏng vấn: ${interview.Job?.JobTitle || 'N/A'}`;
  const description = `Phỏng vấn cho vị trí: ${interview.Job?.JobTitle || 'N/A'}\n` +
                     (interview.Notes ? `Ghi chú: ${interview.Notes}\n` : '') +
                     (interview.InterviewType === 'online' && interview.MeetingLink 
                       ? `Link phỏng vấn: ${interview.MeetingLink}\n` 
                       : '') +
                     (interview.InterviewType === 'offline' && interview.Location 
                       ? `Địa điểm: ${interview.Location}\n` 
                       : '');

  const location = interview.InterviewType === 'offline' 
    ? interview.Location || '' 
    : interview.MeetingLink || '';

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Job4Job//Interview Calendar//EN
BEGIN:VEVENT
UID:interview-${interview.ID}@job4job.com
DTSTAMP:${formatDate(new Date())}
DTSTART:${formatDate(startDate)}
DTEND:${formatDate(endDate)}
SUMMARY:${escapeText(summary)}
DESCRIPTION:${escapeText(description)}
LOCATION:${escapeText(location)}
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;
}

module.exports = InterviewController;


