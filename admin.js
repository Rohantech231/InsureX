document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Shell Navigation Logic ---
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.screen-view');
    const screenNameDisplay = document.getElementById('current-screen-name');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.dataset.target;
            
            // Update nav state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Update breadcrumb
            screenNameDisplay.textContent = item.textContent.trim();

            // Toggle screens
            views.forEach(view => {
                view.classList.remove('active');
            });
            const targetView = document.getElementById(targetId);
            if(targetView) {
                targetView.classList.add('active');
            }
        });
    });

    // --- 2. Toast Notification System ---
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        toast.innerHTML = `
            <div class="toast-inner">
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000); // auto-dismiss 3s
    }

    // --- 3. Screen 1: Register Underwriter ---
    // Character Counter
    const regNameInput = document.getElementById('reg-name');
    const charCounter = document.getElementById('reg-name-counter');
    
    if(regNameInput && charCounter) {
        regNameInput.addEventListener('input', () => {
            const len = regNameInput.value.length;
            charCounter.textContent = `${len} / 50`;
            
            charCounter.classList.remove('orange', 'red');
            if(len >= 50) charCounter.classList.add('red');
            else if(len >= 40) charCounter.classList.add('orange');
            
            validateRegForm();
        });
    }

    // Password Toggle (Global)
    document.querySelectorAll('.toggle-pwd').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if(input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = `<svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
            } else {
                input.type = 'password';
                btn.innerHTML = `<svg class="eye-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
            }
        });
    });

    // Password Rules Validation Logic
    function checkPwdRules(pwd, prefix = '') {
        const rules = {
            length: pwd.length >= 8,
            upper: /[A-Z]/.test(pwd),
            number: /[0-9]/.test(pwd),
            special: /[!@#$%^&*]/.test(pwd)
        };

        let strength = 0;
        
        ['length', 'upper', 'number', 'special'].forEach(key => {
            const el = document.getElementById(`${prefix}rule-${key}`);
            if(!el) return;
            const icon = el.querySelector('svg');
            
            if(rules[key]) {
                el.classList.add('valid');
                icon.classList.remove('error');
                icon.classList.add('success');
                icon.innerHTML = `<polyline points="20 6 9 17 4 12"></polyline>`;
                strength++;
            } else {
                el.classList.remove('valid');
                icon.classList.add('error');
                icon.classList.remove('success');
                icon.innerHTML = `<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>`;
            }
        });

        // Update Strength Bar
        const bars = document.querySelectorAll(`#${prefix}strength-container .bar`);
        const label = document.getElementById(`${prefix}strength-label`);
        
        bars.forEach(b => b.style.backgroundColor = 'var(--border)'); // reset
        
        let color = 'var(--border)';
        let text = 'Weak';
        if(strength === 1) { color = 'var(--danger)'; text = 'Weak'; }
        if(strength === 2) { color = 'var(--warning)'; text = 'Fair'; }
        if(strength === 3) { color = '#84cc16'; text = 'Good'; } // yellow-green
        if(strength === 4) { color = 'var(--success)'; text = 'Strong'; }

        for(let i=0; i<strength; i++) {
            if(bars[i]) bars[i].style.backgroundColor = color;
        }
        if(label) {
            label.textContent = text;
            label.style.color = strength === 0 ? 'var(--text-muted)' : color;
        }
        
        return strength === 4;
    }

    const regPwdInput = document.getElementById('reg-password');
    let isRegPwdValid = false;
    if(regPwdInput) {
        regPwdInput.addEventListener('input', () => {
            isRegPwdValid = checkPwdRules(regPwdInput.value, 'rule-'); // no prefix for screen 1 HTML IDs
            validateRegForm();
        });
    }

    // Reg Form Submissions
    const btnRegister = document.getElementById('btn-register');
    const regDob = document.getElementById('reg-dob');
    const regJoin = document.getElementById('reg-join');
    
    function validateRegForm() {
        if(!btnRegister) return;
        const nameValid = regNameInput.value.trim().length > 0;
        const dobValid = regDob.value.length > 0;
        const joinValid = regJoin.value.length > 0;
        
        if (nameValid && isRegPwdValid && dobValid && joinValid) {
            btnRegister.disabled = false;
        } else {
            btnRegister.disabled = true;
        }
    }

    if(btnRegister) {
        btnRegister.addEventListener('click', () => {
            showToast('✓ Underwriter UW-1042 registered successfully', 'success');
            // reset form naturally
            document.getElementById('form-register').reset();
            charCounter.textContent = '0 / 50';
            checkPwdRules('', 'rule-');
            isRegPwdValid = false;
            btnRegister.disabled = true;
        });
    }

    const clearReg = document.getElementById('btn-clear-reg');
    if(clearReg) {
        clearReg.addEventListener('click', () => {
            document.getElementById('form-register').reset();
            charCounter.textContent = '0 / 50';
            checkPwdRules('', 'rule-');
            isRegPwdValid = false;
            btnRegister.disabled = true;
        });
    }

    // --- 4. Custom Calendar Picker ---
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    function setupCalendar(inputId, wrapperId, popupId, minAgeYears = 0, restrictBeforeId = null) {
        const input = document.getElementById(inputId);
        const trigger = document.getElementById(wrapperId);
        const popup = document.getElementById(popupId);
        
        if(!input || !trigger || !popup) return;
        
        let currentDate = new Date();
        // If min age required, start calendar view there
        if(minAgeYears > 0) {
            currentDate.setFullYear(currentDate.getFullYear() - minAgeYears);
        }
        
        let selectedDate = null;
        
        function renderCalendar() {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            let html = `
                <div class="cal-header">
                    <button type="button" class="cal-nav prev-m">&lt;</button>
                    <span>${months[month]} ${year}</span>
                    <button type="button" class="cal-nav next-m">&gt;</button>
                </div>
                <div class="cal-grid">
                    <div class="cal-day-label">Su</div><div class="cal-day-label">Mo</div>
                    <div class="cal-day-label">Tu</div><div class="cal-day-label">We</div>
                    <div class="cal-day-label">Th</div><div class="cal-day-label">Fr</div>
                    <div class="cal-day-label">Sa</div>
            `;
            
            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const today = new Date();
            
            // Empty slots
            for(let i=0; i<firstDay; i++) {
                html += `<div></div>`;
            }
            
            const restrictBeforeDate = restrictBeforeId ? document.getElementById(restrictBeforeId).value : null;
            let refDate = null;
            if(restrictBeforeDate) {
                refDate = new Date(restrictBeforeDate); // assumes parseable, simplistic for demo
            }

            for(let day=1; day <= daysInMonth; day++) {
                let classes = "cal-day";
                const cellDate = new Date(year, month, day);
                
                // Min age logic
                if (minAgeYears > 0) {
                    const cutoff = new Date();
                    cutoff.setFullYear(cutoff.getFullYear() - minAgeYears);
                    if(cellDate > cutoff) {
                        classes += " disabled";
                    }
                }
                
                // Restrict before logic (Join date can't be before DOB)
                if (refDate && cellDate < refDate) {
                    classes += " disabled";
                }
                
                if (selectedDate && cellDate.getTime() === selectedDate.getTime()) classes += " selected";
                else if (cellDate.toDateString() === today.toDateString()) classes += " today";
                
                html += `<div class="${classes}" data-day="${day}">${day}</div>`;
            }
            
            html += `</div>`;
            popup.innerHTML = html;
            
            // Re-bind click events
            popup.querySelector('.prev-m').onclick = (e) => { e.stopPropagation(); currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); };
            popup.querySelector('.next-m').onclick = (e) => { e.stopPropagation(); currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); };
            
            popup.querySelectorAll('.cal-day:not(.disabled)').forEach(dayEl => {
                dayEl.onclick = (e) => {
                    e.stopPropagation();
                    selectedDate = new Date(year, month, parseInt(dayEl.dataset.day));
                    input.value = `${String(selectedDate.getDate()).padStart(2, '0')} ${months[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`;
                    popup.classList.remove('open');
                    validateRegForm(); // Try trigger global
                };
            });
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-calendar-popup').forEach(p => p.classList.remove('open'));
            renderCalendar();
            popup.classList.add('open');
        });
        
        // Hide on outside click
        document.addEventListener('click', (e) => {
            if(!popup.contains(e.target) && !trigger.contains(e.target)) {
                popup.classList.remove('open');
            }
        });
    }

    setupCalendar('reg-dob', 'reg-dob-wrapper', 'calendar-reg-dob', 18, null);
    setupCalendar('reg-join', 'reg-join-wrapper', 'calendar-reg-join', 0, 'reg-dob');


    // --- 5. Screen 2: Find Underwriter ---
    const btnSearch = document.getElementById('btn-search');
    const findId = document.getElementById('find-id');
    const findError = document.getElementById('find-error');
    const searchResult = document.getElementById('search-result');
    const searchAgain = document.getElementById('search-again-link');

    if(btnSearch) {
        btnSearch.addEventListener('click', () => {
            const val = findId.value.trim().toUpperCase();
            if(val === 'UW-1042') {
                findError.classList.remove('visible');
                searchResult.classList.remove('hidden');
                searchAgain.classList.remove('hidden');
            } else {
                findError.textContent = `No underwriter found with ID '${val || 'empty'}'`;
                findError.classList.add('visible');
                searchResult.classList.add('hidden');
                searchAgain.classList.add('hidden');
            }
        });
    }
    
    if(searchAgain) {
        searchAgain.addEventListener('click', (e) => {
            e.preventDefault();
            searchResult.classList.add('hidden');
            searchAgain.classList.add('hidden');
            findId.value = '';
            findId.focus();
        });
    }
    
    // Cross-navigation
    const navToUpdateBtn = document.getElementById('nav-update-pwd');
    if(navToUpdateBtn) {
        navToUpdateBtn.addEventListener('click', () => {
            document.querySelector('[data-target="screen-update-pwd"]').click();
            document.getElementById('upd-id').value = 'UW-1042';
            document.getElementById('btn-verify-upd').click();
        });
    }
    const navToDeleteBtn = document.getElementById('nav-delete-uw');
    if(navToDeleteBtn) {
        navToDeleteBtn.addEventListener('click', () => {
            document.querySelector('[data-target="screen-delete"]').click();
            document.getElementById('del-id').value = 'UW-1042';
            document.getElementById('btn-verify-del').click();
        });
    }


    // --- 6. Screen 3: Update Password ---
    const btnVerifyUpd = document.getElementById('btn-verify-upd');
    const updIdInput = document.getElementById('upd-id');
    const updChip = document.getElementById('upd-verify-chip');
    const updFields = document.getElementById('upd-pwd-fields');
    const btnUpdPwd = document.getElementById('btn-submit-pwd');
    
    const updNewPwd = document.getElementById('upd-new-pwd');
    const updConfirmPwd = document.getElementById('upd-confirm-pwd');
    const matchVal = document.getElementById('upd-match-validation');

    let isUpdValid = false;

    if(btnVerifyUpd) {
        btnVerifyUpd.addEventListener('click', () => {
            if(updIdInput.value.trim().toUpperCase() === 'UW-1042') {
                updChip.classList.remove('hidden');
                updFields.classList.remove('hidden');
                
                // Make input look read-only
                const wrapper = updIdInput.closest('.verify-row');
                wrapper.classList.add('verified');
                document.getElementById('upd-lock-icon').classList.remove('hidden');
                updIdInput.readOnly = true;
                btnVerifyUpd.style.display = 'none';
            }
        });
    }

    function checkUpdMatches() {
        isUpdValid = checkPwdRules(updNewPwd.value, 'upd-rule-'); // check strength
        const match = updNewPwd.value === updConfirmPwd.value && updNewPwd.value.length > 0;
        
        if (match) {
            matchVal.classList.add('valid');
            matchVal.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Passwords match</span>`;
        } else {
            matchVal.classList.remove('valid');
            matchVal.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg><span>Passwords do not match</span>`;
        }
        
        btnUpdPwd.disabled = !(isUpdValid && match);
    }

    if(updNewPwd) updNewPwd.addEventListener('input', checkUpdMatches);
    if(updConfirmPwd) updConfirmPwd.addEventListener('input', checkUpdMatches);
    
    if(btnUpdPwd) {
        btnUpdPwd.addEventListener('click', () => {
            showToast('✓ Password updated for UW-1042', 'success');
            // Reset
            updNewPwd.value = '';
            updConfirmPwd.value = '';
            updFields.classList.add('hidden');
            updChip.classList.add('hidden');
            updIdInput.readOnly = false;
            updIdInput.value = '';
            document.getElementById('upd-lock-icon').classList.add('hidden');
            const wrapper = updIdInput.closest('.verify-row');
            wrapper.classList.remove('verified');
            btnVerifyUpd.style.display = 'block';
        });
    }


    // --- 7. Screen 4: Delete Underwriter ---
    const btnVerifyDel = document.getElementById('btn-verify-del');
    const delIdInput = document.getElementById('del-id');
    const delWarning = document.getElementById('del-warning');
    const delError = document.getElementById('del-error');
    
    const delConfirmInput = document.getElementById('del-confirm-id');
    const btnSubmitDel = document.getElementById('btn-submit-del');
    const btnCancelDel = document.getElementById('btn-cancel-del');

    if(btnVerifyDel) {
        btnVerifyDel.addEventListener('click', () => {
            if(delIdInput.value.trim().toUpperCase() === 'UW-1042') {
                delError.classList.remove('visible');
                delWarning.classList.remove('hidden');
            } else {
                delError.classList.add('visible');
                delWarning.classList.add('hidden');
            }
        });
    }

    if(delConfirmInput) {
        delConfirmInput.addEventListener('input', () => {
            if(delConfirmInput.value === 'UW-1042') {
                btnSubmitDel.disabled = false;
            } else {
                btnSubmitDel.disabled = true;
            }
        });
    }

    if(btnSubmitDel) {
        btnSubmitDel.addEventListener('click', () => {
            showToast('Underwriter UW-1042 has been permanently removed', 'error');
            // reset
            delWarning.classList.add('hidden');
            delIdInput.value = '';
            delConfirmInput.value = '';
            btnSubmitDel.disabled = true;
        });
    }

    if(btnCancelDel) {
        btnCancelDel.addEventListener('click', () => {
            delWarning.classList.add('hidden');
            delIdInput.value = '';
            delConfirmInput.value = '';
            btnSubmitDel.disabled = true;
        });
    }


    // --- 8. Screen 5: All Underwriters Table (Mock Data) ---
    const uwTableBody = document.getElementById('uw-table-body');
    if(uwTableBody) {
        // Mock DB
        const mockData = [
            { id: 'UW-1042', name: 'Arjun Sharma', dob: '14 Mar 1990', join: '01 Jan 2023' },
            { id: 'UW-1043', name: 'Priya Patel', dob: '22 Jul 1985', join: '15 Feb 2023' },
            { id: 'UW-1044', name: 'Rohan Gupta', dob: '08 Nov 1992', join: '10 Mar 2023' },
            { id: 'UW-1045', name: 'Neha Singh', dob: '30 Apr 1988', join: '05 Apr 2023' },
            { id: 'UW-1046', name: 'Amit Desai', dob: '12 Sep 1981', join: '20 May 2023' }
        ];

        let html = '';
        mockData.forEach(uw => {
            html += `
                <tr>
                    <td><span class="td-id" onclick="document.querySelector('[data-target=\\'screen-find\\']').click(); document.getElementById('find-id').value='${uw.id}'; document.getElementById('btn-search').click()">${uw.id}</span></td>
                    <td>${uw.name}</td>
                    <td>${uw.dob}</td>
                    <td>${uw.join}</td>
                    <td>
                        <div class="td-actions">
                            <button class="action-btn edit" title="Update Password" onclick="document.querySelector('[data-target=\\'screen-update-pwd\\']').click(); document.getElementById('upd-id').value='${uw.id}'; document.getElementById('btn-verify-upd').click();">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
                            </button>
                            <button class="action-btn delete" title="Delete" onclick="document.querySelector('[data-target=\\'screen-delete\\']').click(); document.getElementById('del-id').value='${uw.id}'; document.getElementById('btn-verify-del').click();">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        uwTableBody.innerHTML = html;
        
        // Navigation button above table 'Register New'
        document.getElementById('btn-new-uw').addEventListener('click', () => {
            document.querySelector('[data-target="screen-register"]').click();
        });
    }

});
