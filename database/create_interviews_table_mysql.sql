-- =============================================
-- Tạo bảng Interviews cho hệ thống quản lý lịch phỏng vấn
-- Database: MySQL / MariaDB
-- =============================================

-- Kiểm tra và xóa bảng nếu đã tồn tại (nếu cần)
-- DROP TABLE IF EXISTS Interviews;

-- Tạo bảng Interviews
CREATE TABLE Interviews (
    ID CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    ApplicationID CHAR(36) NULL,
    JobID CHAR(36) NOT NULL,
    CandidateID VARCHAR(450) NOT NULL,
    EmployerID CHAR(36) NOT NULL,
    InterviewDate DATETIME NOT NULL,
    InterviewType VARCHAR(50) NOT NULL DEFAULT 'online',
    Location TEXT NULL,
    MeetingLink TEXT NULL,
    Duration INT NULL DEFAULT 30,
    Status VARCHAR(50) NOT NULL DEFAULT 'pending',
    Notes TEXT NULL,
    CandidateNotes TEXT NULL,
    ReminderSent TINYINT(1) NOT NULL DEFAULT 0,
    ReminderSentAt DATETIME NULL,
    CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UpdatedAt DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    CancelledAt DATETIME NULL,
    CancelledBy VARCHAR(50) NULL,
    CancellationReason TEXT NULL,
    
    -- Foreign Key Constraints
    CONSTRAINT FK_Interviews_JobID FOREIGN KEY (JobID) REFERENCES Jobs(ID) ON DELETE CASCADE,
    CONSTRAINT FK_Interviews_CandidateID FOREIGN KEY (CandidateID) REFERENCES users(Id) ON DELETE CASCADE,
    CONSTRAINT FK_Interviews_EmployerID FOREIGN KEY (EmployerID) REFERENCES Employers(ID) ON DELETE CASCADE
    -- Note: ApplicationID không thể tạo FK vì Applications có composite PK (Job_ID, User_ID)
    -- Có thể tạo trigger hoặc application-level validation thay vì FK constraint
    
    -- Check Constraints (MySQL 8.0.16+)
    CONSTRAINT CHK_Interviews_InterviewType CHECK (InterviewType IN ('online', 'offline')),
    CONSTRAINT CHK_Interviews_Status CHECK (Status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    CONSTRAINT CHK_Interviews_Duration CHECK (Duration >= 15 AND Duration <= 180),
    CONSTRAINT CHK_Interviews_CancelledBy CHECK (CancelledBy IS NULL OR CancelledBy IN ('candidate', 'employer')),
    
    -- Indexes
    INDEX IX_Interviews_JobID (JobID),
    INDEX IX_Interviews_CandidateID (CandidateID),
    INDEX IX_Interviews_EmployerID (EmployerID),
    INDEX IX_Interviews_Status (Status),
    INDEX IX_Interviews_InterviewDate (InterviewDate),
    INDEX IX_Interviews_ApplicationID (ApplicationID),
    INDEX IX_Interviews_Status_Date_Reminder (Status, InterviewDate, ReminderSent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng lưu trữ thông tin lịch phỏng vấn giữa nhà tuyển dụng và ứng viên';

-- Thêm Comments cho các cột (MySQL)
ALTER TABLE Interviews 
    MODIFY COLUMN ID CHAR(36) COMMENT 'ID của lịch phỏng vấn (Primary Key)',
    MODIFY COLUMN ApplicationID CHAR(36) COMMENT 'ID của đơn ứng tuyển (Foreign Key)',
    MODIFY COLUMN JobID CHAR(36) COMMENT 'ID của công việc (Foreign Key)',
    MODIFY COLUMN CandidateID VARCHAR(450) COMMENT 'ID của ứng viên (Foreign Key)',
    MODIFY COLUMN EmployerID CHAR(36) COMMENT 'ID của nhà tuyển dụng (Foreign Key)',
    MODIFY COLUMN InterviewDate DATETIME COMMENT 'Thời gian phỏng vấn',
    MODIFY COLUMN InterviewType VARCHAR(50) COMMENT 'Loại phỏng vấn: online hoặc offline',
    MODIFY COLUMN Location TEXT COMMENT 'Địa điểm phỏng vấn (nếu offline)',
    MODIFY COLUMN MeetingLink TEXT COMMENT 'Link phỏng vấn (nếu online)',
    MODIFY COLUMN Duration INT COMMENT 'Thời lượng phỏng vấn (phút)',
    MODIFY COLUMN Status VARCHAR(50) COMMENT 'Trạng thái: pending, confirmed, cancelled, completed',
    MODIFY COLUMN Notes TEXT COMMENT 'Ghi chú về buổi phỏng vấn',
    MODIFY COLUMN CandidateNotes TEXT COMMENT 'Ghi chú từ ứng viên',
    MODIFY COLUMN ReminderSent TINYINT(1) COMMENT 'Đã gửi nhắc nhở chưa (0 = chưa, 1 = đã gửi)',
    MODIFY COLUMN ReminderSentAt DATETIME COMMENT 'Thời gian gửi nhắc nhở',
    MODIFY COLUMN CreatedAt DATETIME COMMENT 'Thời gian tạo',
    MODIFY COLUMN UpdatedAt DATETIME COMMENT 'Thời gian cập nhật',
    MODIFY COLUMN CancelledAt DATETIME COMMENT 'Thời gian hủy',
    MODIFY COLUMN CancelledBy VARCHAR(50) COMMENT 'Ai hủy: candidate hoặc employer',
    MODIFY COLUMN CancellationReason TEXT COMMENT 'Lý do hủy';

SELECT 'Bảng Interviews đã được tạo thành công!' AS Message;
SELECT 'Các indexes và constraints đã được thiết lập.' AS Message;

