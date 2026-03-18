const InterviewRepository = require('../repositories/interviewRepository');
const Notification = require('../models/notification');
const Application = require('../models/application');

const InterviewService = {
  /**
   * Tạo lịch phỏng vấn mới
   */
  async createInterview(interviewData) {
    // Kiểm tra xung đột thời gian
    const conflict = await InterviewRepository.checkTimeConflict(
      interviewData.CandidateID,
      interviewData.InterviewDate,
      interviewData.Duration || 30
    );

    if (conflict) {
      throw new Error('Ứng viên đã có lịch phỏng vấn khác vào thời gian này');
    }

    const interview = await InterviewRepository.createInterview(interviewData);

    // Tạo thông báo cho ứng viên
    await this.notifyCandidateNewInterview(interview);

    return interview;
  },

  /**
   * Lấy lịch phỏng vấn theo ID
   */
  async getInterviewById(interviewId) {
    return await InterviewRepository.getInterviewById(interviewId);
  },

  /**
   * Lấy lịch phỏng vấn của nhà tuyển dụng
   */
  async getInterviewsByEmployer(employerId, options = {}) {
    return await InterviewRepository.getInterviewsByEmployer(employerId, options);
  },

  /**
   * Lấy lịch phỏng vấn của ứng viên
   */
  async getInterviewsByCandidate(candidateId, options = {}) {
    return await InterviewRepository.getInterviewsByCandidate(candidateId, options);
  },

  /**
   * Cập nhật lịch phỏng vấn
   */
  async updateInterview(interviewId, updateData, updatedBy) {
    const interview = await InterviewRepository.getInterviewById(interviewId);
    
    if (!interview) {
      throw new Error('Không tìm thấy lịch phỏng vấn');
    }

    // Kiểm tra quyền
    if (updatedBy === 'candidate' && interview.CandidateID !== updateData.userId) {
      throw new Error('Bạn không có quyền cập nhật lịch phỏng vấn này');
    }
    if (updatedBy === 'employer' && interview.EmployerID !== updateData.userId) {
      throw new Error('Bạn không có quyền cập nhật lịch phỏng vấn này');
    }

    // Nếu thay đổi thời gian, kiểm tra xung đột
    if (updateData.InterviewDate || updateData.Duration) {
      const newDate = updateData.InterviewDate || interview.InterviewDate;
      const newDuration = updateData.Duration || interview.Duration;
      
      const conflict = await InterviewRepository.checkTimeConflict(
        interview.CandidateID,
        newDate,
        newDuration,
        interviewId
      );

      if (conflict) {
        throw new Error('Ứng viên đã có lịch phỏng vấn khác vào thời gian này');
      }
    }

    const updated = await InterviewRepository.updateInterview(interviewId, updateData);

    // Gửi thông báo nếu có thay đổi quan trọng
    if (updateData.InterviewDate || updateData.Status) {
      await this.notifyInterviewUpdate(updated, updatedBy);
    }

    return updated;
  },

  /**
   * Xác nhận lịch phỏng vấn (bởi ứng viên)
   */
  async confirmInterview(interviewId, candidateId, candidateNotes = null) {
    const interview = await InterviewRepository.getInterviewById(interviewId);
    
    if (!interview) {
      throw new Error('Không tìm thấy lịch phỏng vấn');
    }

    if (interview.CandidateID !== candidateId) {
      throw new Error('Bạn không có quyền xác nhận lịch phỏng vấn này');
    }

    if (interview.Status !== 'pending') {
      throw new Error('Lịch phỏng vấn này không thể xác nhận');
    }

    const confirmed = await InterviewRepository.confirmInterview(interviewId, candidateNotes);

    // Thông báo cho nhà tuyển dụng
    await this.notifyEmployerInterviewConfirmed(confirmed);

    return confirmed;
  },

  /**
   * Hủy lịch phỏng vấn
   */
  async cancelInterview(interviewId, userId, userRole, reason) {
    const interview = await InterviewRepository.getInterviewById(interviewId);
    
    if (!interview) {
      throw new Error('Không tìm thấy lịch phỏng vấn');
    }

    // Kiểm tra quyền
    if (userRole === 'user' && interview.CandidateID !== userId) {
      throw new Error('Bạn không có quyền hủy lịch phỏng vấn này');
    }
    if (userRole === 'recruiter' && interview.EmployerID !== userId) {
      throw new Error('Bạn không có quyền hủy lịch phỏng vấn này');
    }

    const cancelled = await InterviewRepository.cancelInterview(
      interviewId,
      userRole === 'user' ? 'candidate' : 'employer',
      reason
    );

    // Thông báo cho bên còn lại
    if (userRole === 'user') {
      await this.notifyEmployerInterviewCancelled(cancelled, reason);
    } else {
      await this.notifyCandidateInterviewCancelled(cancelled, reason);
    }

    return cancelled;
  },

  /**
   * Đánh dấu hoàn thành
   */
  async completeInterview(interviewId, employerId, notes = null) {
    const interview = await InterviewRepository.getInterviewById(interviewId);
    
    if (!interview) {
      throw new Error('Không tìm thấy lịch phỏng vấn');
    }

    if (interview.EmployerID !== employerId) {
      throw new Error('Bạn không có quyền đánh dấu hoàn thành lịch phỏng vấn này');
    }

    return await InterviewRepository.completeInterview(interviewId, notes);
  },

  /**
   * Gửi thông báo cho ứng viên khi có lịch phỏng vấn mới
   */
  async notifyCandidateNewInterview(interview) {
    try {
      const message = `Bạn đã nhận được lời mời phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}" vào ${new Date(interview.InterviewDate).toLocaleString('vi-VN')}`;
      
      await Notification.create({
        UserID: interview.CandidateID,
        Message: JSON.stringify({
          message: message,
          type: 'interview_invitation',
          data: {
            interviewId: interview.ID,
            jobTitle: interview.Job?.JobTitle,
            interviewDate: interview.InterviewDate,
            interviewType: interview.InterviewType
          }
        }),
        IsRead: false,
        CreatedAt: new Date()
      });
    } catch (error) {
      console.error('Error notifying candidate:', error);
    }
  },

  /**
   * Gửi thông báo khi lịch phỏng vấn được cập nhật
   */
  async notifyInterviewUpdate(interview, updatedBy) {
    try {
      if (updatedBy === 'employer') {
        // Thông báo cho ứng viên
        const message = `Lịch phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}" đã được cập nhật`;
        await Notification.create({
          UserID: interview.CandidateID,
          Message: JSON.stringify({
            message: message,
            type: 'interview_updated',
            data: {
              interviewId: interview.ID,
              jobTitle: interview.Job?.JobTitle
            }
          }),
          IsRead: false,
          CreatedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error notifying interview update:', error);
    }
  },

  /**
   * Gửi thông báo cho nhà tuyển dụng khi ứng viên xác nhận
   */
  async notifyEmployerInterviewConfirmed(interview) {
    try {
      // Tìm employer user ID từ EmployerID
      const Employer = require('../models/employer');
      const employer = await Employer.findByPk(interview.EmployerID);
      
      if (employer && employer.UserID) {
        const message = `Ứng viên đã xác nhận lịch phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}"`;
        
        await Notification.create({
          UserID: employer.UserID,
          Message: JSON.stringify({
            message: message,
            type: 'interview_confirmed',
            data: {
              interviewId: interview.ID,
              jobTitle: interview.Job?.JobTitle
            }
          }),
          IsRead: false,
          CreatedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error notifying employer:', error);
    }
  },

  /**
   * Gửi thông báo khi lịch phỏng vấn bị hủy
   */
  async notifyEmployerInterviewCancelled(interview, reason) {
    try {
      const Employer = require('../models/employer');
      const employer = await Employer.findByPk(interview.EmployerID);
      
      if (employer && employer.UserID) {
        const message = `Ứng viên đã hủy lịch phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}". Lý do: ${reason || 'Không có'}`;
        
        await Notification.create({
          UserID: employer.UserID,
          Message: JSON.stringify({
            message: message,
            type: 'interview_cancelled',
            data: {
              interviewId: interview.ID,
              jobTitle: interview.Job?.JobTitle,
              reason: reason
            }
          }),
          IsRead: false,
          CreatedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error notifying employer cancellation:', error);
    }
  },

  async notifyCandidateInterviewCancelled(interview, reason) {
    try {
      const message = `Lịch phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}" đã bị hủy bởi nhà tuyển dụng. Lý do: ${reason || 'Không có'}`;
      
      await Notification.create({
        UserID: interview.CandidateID,
        Message: JSON.stringify({
          message: message,
          type: 'interview_cancelled',
          data: {
            interviewId: interview.ID,
            jobTitle: interview.Job?.JobTitle,
            reason: reason
          }
        }),
        IsRead: false,
        CreatedAt: new Date()
      });
    } catch (error) {
      console.error('Error notifying candidate cancellation:', error);
    }
  },

  /**
   * Gửi nhắc nhở cho các lịch phỏng vấn sắp tới
   */
  async sendReminders(hoursBefore = 24) {
    const upcomingInterviews = await InterviewRepository.getUpcomingInterviewsForReminder(hoursBefore);
    
    const results = [];
    for (const interview of upcomingInterviews) {
      try {
        // Gửi thông báo cho ứng viên
        const candidateMessage = `Nhắc nhở: Bạn có lịch phỏng vấn cho vị trí "${interview.Job?.JobTitle || 'N/A'}" vào ${new Date(interview.InterviewDate).toLocaleString('vi-VN')}`;
        
        await Notification.create({
          UserID: interview.CandidateID,
          Message: JSON.stringify({
            message: candidateMessage,
            type: 'interview_reminder',
            data: {
              interviewId: interview.ID,
              jobTitle: interview.Job?.JobTitle,
              interviewDate: interview.InterviewDate
            }
          }),
          IsRead: false,
          CreatedAt: new Date()
        });

        // Gửi thông báo cho nhà tuyển dụng
        const Employer = require('../models/employer');
        const employer = await Employer.findByPk(interview.EmployerID);
        
        if (employer && employer.UserID) {
          const employerMessage = `Nhắc nhở: Bạn có lịch phỏng vấn với ứng viên cho vị trí "${interview.Job?.JobTitle || 'N/A'}" vào ${new Date(interview.InterviewDate).toLocaleString('vi-VN')}`;
          
          await Notification.create({
            UserID: employer.UserID,
            Message: JSON.stringify({
              message: employerMessage,
              type: 'interview_reminder',
              data: {
                interviewId: interview.ID,
                jobTitle: interview.Job?.JobTitle,
                interviewDate: interview.InterviewDate
              }
            }),
            IsRead: false,
            CreatedAt: new Date()
          });
        }

        // Đánh dấu đã gửi nhắc nhở
        await InterviewRepository.markReminderSent(interview.ID);
        
        results.push({ interviewId: interview.ID, success: true });
      } catch (error) {
        console.error(`Error sending reminder for interview ${interview.ID}:`, error);
        results.push({ interviewId: interview.ID, success: false, error: error.message });
      }
    }

    return results;
  }
};

module.exports = InterviewService;


