document.addEventListener('DOMContentLoaded', () => {
    // 1. Tab Switching Logic
    const tabs = document.querySelectorAll('.tab');
    const indicator = document.querySelector('.tab-indicator');
    const forms = document.querySelectorAll('.form-content');

    function updateIndicator(tab) {
        if (!tab) return;
        indicator.style.width = `${tab.offsetWidth}px`;
        indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
    }

    // Initialize indicator position
    if (tabs.length > 0) {
        // Small delay to ensure layout is calculated
        setTimeout(() => updateIndicator(tabs[0]), 50);
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Ignore if already active
            if (tab.classList.contains('active')) return;
            
            // 1a. Update Tabs
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updateIndicator(tab);
            
            // 1b. Update Forms & Trigger Animations
            const targetId = `${tab.dataset.tab}-form`;
            
            forms.forEach(f => {
                f.classList.remove('active');
                f.classList.remove('fade-up'); // Ensure we clean it up if left over
            });
            
            const targetForm = document.getElementById(targetId);
            if (targetForm) {
                targetForm.classList.add('active');
            }
        });
    });

    const showRegister = document.getElementById('show-register');
    const showLogin = document.getElementById('show-login');
    const userForm = document.getElementById('user-form');
    const registerForm = document.getElementById('register-form');

    if (showRegister && showLogin && userForm && registerForm) {
        showRegister.addEventListener('click', (e) => {
            e.preventDefault();
            userForm.classList.remove('active');
            registerForm.classList.add('active');
        });

        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            registerForm.classList.remove('active');
            userForm.classList.add('active');
        });
    }

    // Handle resize to keep indicator aligned
    window.addEventListener('resize', () => {
        const activeTab = document.querySelector('.tab.active');
        updateIndicator(activeTab);
    });

    // 2. Toggle Password Visibility
    const toggleBtns = document.querySelectorAll('.toggle-pwd');
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = `
                    <svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                        <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                `;
            } else {
                input.type = 'password';
                btn.innerHTML = `
                    <svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                `;
            }
        });
    });

    // 3. OTP Auto-Advance Logic
    const otpContainer = document.getElementById('otp-container');
    if (otpContainer) {
        const otpInputs = otpContainer.querySelectorAll('.otp-box');
        
        otpInputs.forEach((input, index) => {
            // Focus next on input
            input.addEventListener('input', (e) => {
                // Ensure only numbers are kept
                input.value = input.value.replace(/\D/g, '');
                
                if (input.value && index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                }
            });
            
            // Focus prev on backspace
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !input.value && index > 0) {
                    otpInputs[index - 1].focus();
                }
            });
            
            // Handle pasting complete code
            input.addEventListener('paste', (e) => {
                e.preventDefault();
                const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '');
                
                pastedData.split('').forEach((char, i) => {
                    const targetIndex = index + i;
                    if (targetIndex < otpInputs.length) {
                        otpInputs[targetIndex].value = char;
                        if (targetIndex < otpInputs.length - 1) {
                            otpInputs[targetIndex + 1].focus();
                        } else {
                            otpInputs[targetIndex].focus();
                        }
                    }
                });
            });
        });
    }

    // 4. Input clear error on focus
    const allInputs = document.querySelectorAll('input');
    allInputs.forEach(input => {
        input.addEventListener('focus', () => {
            const group = input.closest('.input-group');
            if (group) {
                group.classList.remove('is-error');
            }
        });
    });
});

// 5. Form Submission Interactions (Mock)
function shakeForm(formId) {
    const form = document.querySelector(`#${formId} .actual-form`);
    if (form) {
        form.classList.remove('shake');
        void form.offsetWidth; // trigger reflow
        form.classList.add('shake');
    }
}

function handleUserSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('user-btn');
    const form = e.target;
    const emailInput = form.querySelector('#email');
    
    // Simulate API Call Loading state
    btn.classList.add('loading');
    
    setTimeout(() => {
        btn.classList.remove('loading');
        
        if (!emailInput.value.includes('@')) {
            shakeForm('user-form');
            emailInput.closest('.input-group').classList.add('is-error');
        } else {
            // Mock Success
            window.location.href = 'user.html';
        }
        
    }, 600); // 600ms delay to see spinner
    
    return false;
}

function handleRegisterSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('register-btn');
    const form = e.target;
    const emailInput = form.querySelector('#reg-email');
    
    btn.classList.add('loading');
    
    setTimeout(() => {
        btn.classList.remove('loading');
        
        if (!emailInput.value.includes('@')) {
            shakeForm('register-form');
            emailInput.closest('.input-group').classList.add('is-error');
        } else {
            // Mock Success -> create account and auto-login
            window.location.href = 'user.html?new=1';
        }
    }, 600);
    
    return false;
}

function handleAdminSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('admin-btn');
    const form = e.target;
    const adminId = form.querySelector('#admin-id').value;
    const password = form.querySelector('#admin-password').value;
    const otpInputs = form.querySelectorAll('.otp-box');
    const otp = Array.from(otpInputs).map(input => input.value).join('');
    
    btn.classList.add('loading');
    
    setTimeout(() => {
        btn.classList.remove('loading');
        
        // Mock validation: check for demo credentials
        if (adminId === 'admin' && password === 'password' && otp === '123456') {
            // Success: redirect
            window.location.href = 'admin.html';
        } else {
            // Error
            shakeForm('admin-form');
            // Mark fields as error if needed
            if (adminId !== 'admin') {
                form.querySelector('#admin-id').closest('.input-group').classList.add('is-error');
            }
            if (password !== 'password') {
                form.querySelector('#admin-password').closest('.input-group').classList.add('is-error');
            }
            if (otp !== '123456') {
                // Mark OTP container as error
                const otpContainer = form.querySelector('.otp-container');
                otpContainer.classList.add('is-error');
            }
        }
    }, 600);
    
    return false;
}
