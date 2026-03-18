let dulieu;
    document.addEventListener('DOMContentLoaded', function() {
        fetch('/getEmployerByUserId')
            .then(response => response.json())
            .then(data => {
                dulieu = data;
                
                if (data.ID) {
                    document.querySelector('.employer-form').insertAdjacentHTML('afterbegin', `<input type="hidden" id="ID" name="ID" value="${data.ID}">`);
                }
                document.querySelector('.logo-preview').src = data.CompanyLogo;
                document.getElementById('UserID').value = data.UserID || '';
                document.getElementById('CompanyName').value = data.CompanyName || '';
                document.getElementById('CompanyEmail').value = data.CompanyEmail || '';
                document.getElementById('CompanySize').value = data.CompanySize || '';
                document.getElementById('CompanyDescription').value = data.CompanyDescription || '';
                
                // Hiển thị logo nếu có
                if (data.CompanyLogo) {
                    document.querySelector('.logo-preview').src = data.CompanyLogo;
                }

                const licenseLink = document.querySelector('a[href="license.pdf"]');
                if (data.LicenseDocument) {
                    licenseLink.href = data.LicenseDocument;
                    licenseLink.textContent = 'Xem giấy phép kinh doanh';
                } else {
                    licenseLink.style.display = 'none'; // ẩn nếu không có
                }
            })
            .catch(error => console.error('Error fetching recruiter info:', error));
    });


    document.querySelector('.employer-form').addEventListener('submit', async function (event) {
        event.preventDefault();

        const logoFile = document.querySelector('input[name="CompanyLogo"]').files[0];
        const licenseFile = document.querySelector('input[name="LicenseDocument"]').files[0];

        // Upload file lên server, nhận lại tên file
        const logoFileName = await uploadFile(logoFile, 'CompanyLogo');
        const licenseFileName = await uploadFile(licenseFile, 'LicenseDocument');

        // Chuẩn bị JSON để gửi
        const payload = {
            ID: document.getElementById('ID')?.value,
            UserID: document.getElementById('UserID').value,
            CompanyName: document.getElementById('CompanyName').value,
            CompanyEmail: document.getElementById('CompanyEmail').value,
            CompanySize: document.getElementById('CompanySize').value,
            CompanyDescription: document.getElementById('CompanyDescription').value,
            CompanyLogo: logoFileName || dulieu?.CompanyLogo || '',
            LicenseDocument: licenseFileName || dulieu?.LicenseDocument || ''
        };

        // Gửi request bằng JSON
        const method = payload.ID ? 'PUT' : 'POST';
        const url = payload.ID ? `/api/employers/${payload.ID}` : '/api/employers';

        fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
            .then(async response => {
            const data = await response.json();

            if (response.status === 201) {
              alert('Tạo mới thông tin công ty thành công!');
            } else if (response.ok) {
              alert('Thông tin công ty đã được cập nhật thành công!');
            } else {
              alert('Đã xảy ra lỗi khi cập nhật thông tin công ty.');
              console.error('Lỗi chi tiết:', data);
            }
          })
          .catch(error => console.error('Lỗi gửi dữ liệu:', error));
    });



    async function uploadFile(file, fieldName) {
        if (!file) return '';

        const formData = new FormData();
        formData.append('file', file);
        formData.append('field', fieldName);

        const res = await fetch('/upload', {
            method: 'POST',
            body: formData
        });

        const result = await res.json();
        return result.filename; // chuỗi tên file trả về từ server
    }