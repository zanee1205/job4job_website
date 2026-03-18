// Hiển thị modal đăng nhập
document.getElementById("showLoginModal").addEventListener("click", () => {
    document.getElementById("loginModal").classList.remove("d-none");
    document.getElementById("loginForm").classList.remove("d-none");
    document.getElementById("signupForm").classList.add("d-none");
    document.getElementById("modalTitle").textContent = "Đăng nhập";
  });
  
  // Đóng modal
  document.getElementById("closeLoginModal").addEventListener("click", () => {
    document.getElementById("loginModal").classList.add("d-none");
  });
  
  document.getElementById("showSignup").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("loginForm").classList.add("d-none");
    document.getElementById("signupForm").classList.remove("d-none");
  });

  document.getElementById("showLogin").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("signupForm").classList.add("d-none");
    document.getElementById("loginForm").classList.remove("d-none");
  });
  