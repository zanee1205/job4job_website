const InterviewService = require('./interviewService');
const cron = require('node-cron');

/**
 * Service quản lý nhắc nhở lịch phỏng vấn tự động
 */
class InterviewReminderService {
  /**
   * Khởi động scheduled job để gửi nhắc nhở
   * Chạy mỗi giờ để kiểm tra và gửi nhắc nhở cho các lịch phỏng vấn sắp tới
   */
  static startReminderScheduler() {
    // Chạy mỗi giờ
    cron.schedule('0 * * * *', async () => {
      console.log('[Interview Reminder] Checking for upcoming interviews...');
      try {
        const results = await InterviewService.sendReminders(24); // Nhắc nhở 24 giờ trước
        console.log(`[Interview Reminder] Sent ${results.filter(r => r.success).length} reminders`);
      } catch (error) {
        console.error('[Interview Reminder] Error sending reminders:', error);
      }
    });

    // Chạy mỗi 6 giờ để nhắc nhở 6 giờ trước
    cron.schedule('0 */6 * * *', async () => {
      console.log('[Interview Reminder] Sending 6-hour reminders...');
      try {
        const results = await InterviewService.sendReminders(6);
        console.log(`[Interview Reminder] Sent ${results.filter(r => r.success).length} 6-hour reminders`);
      } catch (error) {
        console.error('[Interview Reminder] Error sending 6-hour reminders:', error);
      }
    });

    console.log('[Interview Reminder] Scheduler started');
  }
}

module.exports = InterviewReminderService;


