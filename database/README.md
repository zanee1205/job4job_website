# Database Migration Scripts

## Tạo bảng Interviews

Có 2 file SQL cho 2 loại database:

### 1. SQL Server
- File: `create_interviews_table.sql`
- Sử dụng cho: SQL Server, Azure SQL Database
- Chạy trong SQL Server Management Studio (SSMS) hoặc Azure Data Studio

### 2. MySQL / MariaDB
- File: `create_interviews_table_mysql.sql`
- Sử dụng cho: MySQL 8.0+, MariaDB 10.3+
- Chạy trong MySQL Workbench, phpMyAdmin, hoặc command line

## Cách chạy

### SQL Server:
```sql
-- Mở file create_interviews_table.sql trong SSMS
-- Hoặc chạy lệnh:
sqlcmd -S server_name -d database_name -i create_interviews_table.sql
```

### MySQL:
```bash
mysql -u username -p database_name < create_interviews_table_mysql.sql
```

Hoặc trong MySQL Workbench:
1. Mở file `create_interviews_table_mysql.sql`
2. Chọn database
3. Execute

## Cấu trúc bảng

Bảng `Interviews` bao gồm:
- **ID**: Primary Key (UUID/UNIQUEIDENTIFIER)
- **ApplicationID**: Foreign Key đến Applications (nullable)
- **JobID**: Foreign Key đến Jobs
- **CandidateID**: Foreign Key đến Users
- **EmployerID**: Foreign Key đến Employers
- **InterviewDate**: Thời gian phỏng vấn
- **InterviewType**: Loại phỏng vấn (online/offline)
- **Location**: Địa điểm (nếu offline)
- **MeetingLink**: Link phỏng vấn (nếu online)
- **Duration**: Thời lượng (phút)
- **Status**: Trạng thái (pending/confirmed/cancelled/completed)
- **Notes**: Ghi chú từ nhà tuyển dụng
- **CandidateNotes**: Ghi chú từ ứng viên
- **ReminderSent**: Đã gửi nhắc nhở chưa
- **ReminderSentAt**: Thời gian gửi nhắc nhở
- **CreatedAt**: Thời gian tạo
- **UpdatedAt**: Thời gian cập nhật
- **CancelledAt**: Thời gian hủy
- **CancelledBy**: Ai hủy (candidate/employer)
- **CancellationReason**: Lý do hủy

## Indexes

Các indexes được tạo để tối ưu hiệu suất:
- `IX_Interviews_JobID`
- `IX_Interviews_CandidateID`
- `IX_Interviews_EmployerID`
- `IX_Interviews_Status`
- `IX_Interviews_InterviewDate`
- `IX_Interviews_ApplicationID`
- `IX_Interviews_Status_Date_Reminder` (composite index)

## Constraints

- Foreign Keys: Đảm bảo tính toàn vẹn dữ liệu
- Check Constraints: Validate dữ liệu đầu vào
  - InterviewType: chỉ 'online' hoặc 'offline'
  - Status: chỉ 'pending', 'confirmed', 'cancelled', 'completed'
  - Duration: từ 15 đến 180 phút
  - CancelledBy: chỉ 'candidate' hoặc 'employer' (nếu có)

## Lưu ý

1. Đảm bảo các bảng `Jobs`, `Users`, `Employers`, `Applications` đã tồn tại trước khi chạy script
2. Nếu bảng `Interviews` đã tồn tại, cần xóa trước (uncomment dòng DROP TABLE)
3. Kiểm tra tên bảng và cột trong database của bạn có khớp với script không
4. Đối với MySQL, cần MySQL 8.0.16+ để hỗ trợ CHECK constraints


