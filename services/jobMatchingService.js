const CandidateProfile = require('../models/candidateProfile');
const Job = require('../models/job');
const Application = require('../models/application');

/**
 * Service tính điểm khớp giữa CV của ứng viên và công việc
 */
class JobMatchingService {
  /**
   * Tính điểm khớp tổng thể giữa CV và Job
   * @param {Object} candidateProfile - Hồ sơ ứng viên
   * @param {Object} job - Công việc
   * @returns {Object} - { score: number, details: object, reasons: array }
   */
  static calculateMatchScore(candidateProfile, job) {
    if (!candidateProfile || !job) {
      return { score: 0, details: {}, reasons: [] };
    }

    const details = {};
    const reasons = [];
    let totalScore = 0;

    // 1. Khớp vị trí mong muốn với tiêu đề công việc (30 điểm)
    const positionScore = this.matchPosition(candidateProfile, job);
    details.positionMatch = positionScore;
    totalScore += positionScore;
    if (positionScore > 0) {
      reasons.push(`Vị trí mong muốn khớp với công việc (+${positionScore}%)`);
    }

    // 2. Khớp kỹ năng (25 điểm)
    const skillsScore = this.matchSkills(candidateProfile, job);
    details.skillsMatch = skillsScore;
    totalScore += skillsScore;
    if (skillsScore > 0) {
      reasons.push(`Kỹ năng phù hợp (+${skillsScore}%)`);
    }

    // 3. Khớp kinh nghiệm làm việc (20 điểm)
    const experienceScore = this.matchExperience(candidateProfile, job);
    details.experienceMatch = experienceScore;
    totalScore += experienceScore;
    if (experienceScore > 0) {
      reasons.push(`Kinh nghiệm phù hợp (+${experienceScore}%)`);
    }

    // 4. Khớp địa điểm (10 điểm)
    const locationScore = this.matchLocation(candidateProfile, job);
    details.locationMatch = locationScore;
    totalScore += locationScore;
    if (locationScore > 0) {
      reasons.push(`Địa điểm phù hợp (+${locationScore}%)`);
    }

    // 5. Khớp mức lương mong muốn (10 điểm)
    const salaryScore = this.matchSalary(candidateProfile, job);
    details.salaryMatch = salaryScore;
    totalScore += salaryScore;
    if (salaryScore > 0) {
      reasons.push(`Mức lương phù hợp (+${salaryScore}%)`);
    }

    // 6. Khớp học vấn (5 điểm)
    const educationScore = this.matchEducation(candidateProfile, job);
    details.educationMatch = educationScore;
    totalScore += educationScore;
    if (educationScore > 0) {
      reasons.push(`Học vấn phù hợp (+${educationScore}%)`);
    }

    // Đảm bảo điểm không vượt quá 100
    totalScore = Math.min(totalScore, 100);

    return {
      score: Math.round(totalScore),
      details,
      reasons: reasons.length > 0 ? reasons : ['Chưa có điểm khớp nào']
    };
  }

  /**
   * Khớp vị trí mong muốn với tiêu đề công việc
   */
  static matchPosition(candidateProfile, job) {
    if (!candidateProfile.DesiredPosition || !job.JobTitle) {
      return 0;
    }

    const desiredPosition = candidateProfile.DesiredPosition.toLowerCase();
    const jobTitle = job.JobTitle.toLowerCase();

    // Kiểm tra khớp chính xác
    if (desiredPosition === jobTitle) {
      return 30;
    }

    // Kiểm tra khớp một phần
    const desiredWords = desiredPosition.split(/\s+/);
    const jobWords = jobTitle.split(/\s+/);
    
    let matchCount = 0;
    desiredWords.forEach(word => {
      if (word.length > 2 && jobWords.some(jw => jw.includes(word) || word.includes(jw))) {
        matchCount++;
      }
    });

    if (matchCount === 0) return 0;
    
    // Tính điểm dựa trên tỷ lệ khớp
    const matchRatio = matchCount / Math.max(desiredWords.length, jobWords.length);
    return Math.round(matchRatio * 30);
  }

  /**
   * Khớp kỹ năng
   */
  static matchSkills(candidateProfile, job) {
    if (!candidateProfile.Skills) {
      return 0;
    }

    const candidateSkills = this.extractSkills(candidateProfile.Skills);
    if (candidateSkills.length === 0) {
      return 0;
    }

    // Tìm kỹ năng trong job requirements và description
    const jobText = `${job.Requirements || ''} ${job.JobDescription || ''}`.toLowerCase();
    let matchedSkills = 0;

    candidateSkills.forEach(skill => {
      if (jobText.includes(skill.toLowerCase())) {
        matchedSkills++;
      }
    });

    if (matchedSkills === 0) return 0;

    const matchRatio = matchedSkills / candidateSkills.length;
    return Math.round(matchRatio * 25);
  }

  /**
   * Khớp kinh nghiệm làm việc
   */
  static matchExperience(candidateProfile, job) {
    if (!candidateProfile.WorkExperience) {
      return 0;
    }

    const experience = candidateProfile.WorkExperience.toLowerCase();
    const jobText = `${job.Requirements || ''} ${job.JobDescription || ''}`.toLowerCase();

    // Tìm các từ khóa về kinh nghiệm trong job
    const experienceKeywords = ['kinh nghiệm', 'experience', 'năm', 'year', 'thâm niên'];
    let hasExperienceKeyword = false;

    experienceKeywords.forEach(keyword => {
      if (jobText.includes(keyword)) {
        hasExperienceKeyword = true;
      }
    });

    if (!hasExperienceKeyword) {
      return 10; // Nếu job không yêu cầu kinh nghiệm cụ thể, cho điểm cơ bản
    }

    // Kiểm tra xem CV có đề cập đến các từ khóa trong job không
    const jobWords = jobText.split(/\s+/).filter(w => w.length > 3);
    let matchCount = 0;

    jobWords.forEach(word => {
      if (experience.includes(word)) {
        matchCount++;
      }
    });

    if (matchCount === 0) return 5;

    const matchRatio = Math.min(matchCount / 10, 1); // Tối đa 10 từ khóa
    return Math.round(5 + matchRatio * 15);
  }

  /**
   * Khớp địa điểm
   */
  static matchLocation(candidateProfile, job) {
    if (!candidateProfile.Address || !job.Locate) {
      return 0;
    }

    const candidateLocation = candidateProfile.Address.toLowerCase();
    const jobLocation = job.Locate.toLowerCase();

    // Khớp chính xác
    if (candidateLocation === jobLocation) {
      return 10;
    }

    // Khớp một phần (ví dụ: "Hà Nội" và "Quận Cầu Giấy, Hà Nội")
    const candidateWords = candidateLocation.split(/[,\s]+/);
    const jobWords = jobLocation.split(/[,\s]+/);

    for (const cWord of candidateWords) {
      if (cWord.length > 2 && jobWords.some(jWord => jWord.includes(cWord) || cWord.includes(jWord))) {
        return 7;
      }
    }

    return 0;
  }

  /**
   * Khớp mức lương
   */
  static matchSalary(candidateProfile, job) {
    if (!candidateProfile.DesiredSalary || !job.Salary) {
      return 5; // Cho điểm cơ bản nếu không có thông tin
    }

    const desiredSalary = this.extractSalary(candidateProfile.DesiredSalary);
    const jobSalary = this.extractSalary(job.Salary);

    if (!desiredSalary || !jobSalary) {
      return 5;
    }

    // Tính tỷ lệ khớp
    const ratio = Math.min(desiredSalary.min / jobSalary.max, jobSalary.max / desiredSalary.min);
    
    if (ratio >= 0.9) {
      return 10; // Khớp tốt
    } else if (ratio >= 0.7) {
      return 7; // Khớp khá
    } else if (ratio >= 0.5) {
      return 5; // Khớp trung bình
    }

    return 2; // Không khớp nhiều
  }

  /**
   * Khớp học vấn
   */
  static matchEducation(candidateProfile, job) {
    if (!candidateProfile.Education) {
      return 0;
    }

    const education = candidateProfile.Education.toLowerCase();
    const jobText = `${job.Requirements || ''} ${job.JobDescription || ''}`.toLowerCase();

    const educationKeywords = ['đại học', 'cao đẳng', 'trung cấp', 'thạc sĩ', 'tiến sĩ', 
                              'university', 'college', 'bachelor', 'master', 'phd'];

    for (const keyword of educationKeywords) {
      if (jobText.includes(keyword) && education.includes(keyword)) {
        return 5;
      }
    }

    return 0;
  }

  /**
   * Trích xuất kỹ năng từ text
   */
  static extractSkills(skillsText) {
    if (!skillsText) return [];

    // Tách theo dấu phẩy, chấm phẩy, hoặc xuống dòng
    const skills = skillsText
      .split(/[,;\n\r]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0 && s.length < 50); // Lọc các kỹ năng hợp lệ

    return skills;
  }

  /**
   * Trích xuất mức lương từ text
   */
  static extractSalary(salaryText) {
    if (!salaryText) return null;

    const text = salaryText.toLowerCase();
    const numbers = text.match(/\d+/g);

    if (!numbers || numbers.length === 0) {
      return null;
    }

    const nums = numbers.map(n => parseInt(n));

    // Tìm min và max
    let min = Math.min(...nums);
    let max = Math.max(...nums);

    // Nếu chỉ có 1 số, coi như là min, max = min * 1.5
    if (nums.length === 1) {
      max = min * 1.5;
    }

    // Chuyển đổi đơn vị (triệu VNĐ)
    if (text.includes('triệu') || text.includes('million')) {
      min = min * 1000000;
      max = max * 1000000;
    } else if (text.includes('nghìn') || text.includes('thousand')) {
      min = min * 1000;
      max = max * 1000;
    }

    return { min, max };
  }

  /**
   * Lấy lịch sử ứng tuyển của ứng viên để cải thiện gợi ý
   */
  static async getApplicationHistory(userId) {
    try {
      const applications = await Application.findAll({
        where: { User_ID: userId },
        include: [{
          model: Job,
          as: 'Job',
          attributes: ['ID', 'JobTitle', 'CategoryId', 'Locate', 'Salary']
        }],
        order: [['ApplyDate', 'DESC']],
        limit: 20
      });

      return applications.map(app => app.Job).filter(job => job !== null);
    } catch (error) {
      console.error('Error getting application history:', error);
      return [];
    }
  }
}

module.exports = JobMatchingService;


