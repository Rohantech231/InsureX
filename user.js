document.addEventListener('DOMContentLoaded', () => {

    // --- Global Shell Routing ---
    const navItems = document.querySelectorAll('.nav-item');
    const screens = document.querySelectorAll('.screen-view');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.dataset.target;
            if (!targetId) return;

            // Handle active styling (only for visible top nav items)
            if(!item.classList.contains('hidden')) {
                navItems.forEach(nav => {
                    if(!nav.classList.contains('hidden')) nav.classList.remove('active');
                });
                item.classList.add('active');
            } else {
                // If it's a hidden nav link (like routing to Details), manually set "My Policies" as active
                navItems.forEach(nav => {
                    if(nav.dataset.target === 'screen-policies') {
                        nav.classList.add('active');
                    } else if(!nav.classList.contains('hidden')) {
                        nav.classList.remove('active');
                    }
                });
            }

            // Route screens
            screens.forEach(s => s.classList.remove('active'));
            const targetScreen = document.getElementById(targetId);
            if (targetScreen) targetScreen.classList.add('active');
            
            // Re-eval premium sticky if we navigate away
            if(targetId !== 'screen-apply') {
                document.getElementById('premium-summary').classList.remove('visible');
            } else if (currentWizardStep === 4) {
                document.getElementById('premium-summary').classList.add('visible');
            }
        });
    });

    // Profile Dropdown
    const userProfile = document.querySelector('.user-profile');
    const dropdown = document.querySelector('.profile-dropdown');
    userProfile.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
    });
    document.addEventListener('click', () => {
        dropdown.classList.remove('show');
    });

    // --- Dynamic Application State ---
    
    // Check if user has submitted an application during this session
    if (localStorage.getItem('insurex_has_app') === 'true') {
        const valPending = document.getElementById('val-pending');
        if (valPending) valPending.textContent = '1';

        const appDataRaw = localStorage.getItem('insurex_app_data');
        let appData = { make: 'Honda', model: 'City', year: '2021', reg: 'NEW APP', plan: 'Comprehensive' };
        if (appDataRaw) {
            try { appData = JSON.parse(appDataRaw); } catch(e) {}
        }

        const appTableBody = document.getElementById('app-table-body');
        if (appTableBody) {
            appTableBody.innerHTML = `
                <tr>
                    <td>APP-20455</td>
                    <td>${appData.make} ${appData.model} ${appData.year}</td>
                    <td>${appData.plan}</td>
                    <td>Today</td>
                    <td><span class="pill status-review">Under Review</span></td>
                </tr>
            `;
        }
        
        const tabPending = document.getElementById('tab-pending');
        if (tabPending) tabPending.textContent = 'Pending (1)';
        
        const pendingEmpty = document.getElementById('pending-empty');
        if (pendingEmpty) pendingEmpty.classList.add('hidden');
        
        const pendingList = document.getElementById('pending-list');
        if (pendingList) {
            pendingList.classList.remove('hidden');
            pendingList.innerHTML = `
                <div class="policy-list-card">
                    <div class="policy-status bg-warning-light text-warning">Pending Review</div>
                    <div class="pc-top">
                        <div class="veh-icon-bg"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1A1A2E" stroke-width="2"><rect x="3" y="11" width="18" height="8" rx="2"></rect><path d="M3 11l2.5-6h13L21 11"></path><circle cx="7" cy="15" r="1"></circle><circle cx="17" cy="15" r="1"></circle></svg></div>
                        <div class="pc-head">
                            <h3>${appData.reg !== 'NEW APP' && appData.reg !== '' ? appData.reg : 'NEW APP'} <span class="muted fw-400">&middot; ${appData.make} ${appData.model} ${appData.year}</span></h3>
                            <p class="plan-line">Plan: ${appData.plan}</p>
                            <p class="muted font-13">APP-20455 &middot; Submitted Today</p>
                        </div>
                    </div>
                    <div class="pc-divider"></div>
                    <div class="pc-actions">
                        <button class="btn-ghost flex-btn">Track Application</button>
                    </div>
                </div>
            `;
        }
    }

    // Dashboard animations trigger
    setTimeout(() => {
        document.querySelectorAll('.loaded-card').forEach((el, index) => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
            el.style.transition = `all 200ms ease ${index * 50}ms`;
        });
    }, 100);

    // --- Screen 2: Apply Wizard SPA Logic ---
    window.currentWizardStep = 1;
    const steps = document.querySelectorAll('.wizard-step');
    const headerSteps = document.querySelectorAll('.stepper .step');
    const connectors = document.querySelectorAll('.stepper .connector');
    
    window.goToStep = function(stepNum) {
        // Hide all steps
        steps.forEach(s => s.classList.remove('active-step'));
        
        // Show target step
        document.getElementById(`step-${stepNum}`).classList.add('active-step');
        
        // Manage top Stepper visuals
        if(stepNum <= 4) {
            headerSteps.forEach((st, idx) => {
                const sNum = parseInt(st.dataset.step);
                st.classList.remove('active', 'completed', 'upcoming');
                
                if (sNum < stepNum) {
                    st.classList.add('completed');
                    st.querySelector('.circle').innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                } else if (sNum === stepNum) {
                    st.classList.add('active');
                    st.querySelector('.circle').innerHTML = sNum;
                } else {
                    st.classList.add('upcoming');
                    st.querySelector('.circle').innerHTML = sNum;
                }
            });

            // Connectors
            connectors.forEach((conn, idx) => {
                if (idx < stepNum - 1) {
                    conn.classList.add('filled');
                } else {
                    conn.classList.remove('filled');
                }
            });
        } else {
            // Step 5: Success. Hide stepper.
            document.querySelector('.stepper').classList.add('hidden');
        }

        currentWizardStep = stepNum;

        // Premium summary stickiness
        const premiumBox = document.getElementById('premium-summary');
        if (stepNum === 4) {
            premiumBox.classList.add('visible');
        } else {
            premiumBox.classList.remove('visible');
        }
    };

    // Dependent Select Mock (Make -> Model)
    const vehMake = document.getElementById('veh-make');
    const vehModel = document.getElementById('veh-model');
    if(vehMake && vehModel) {
        vehMake.addEventListener('change', () => {
            vehModel.disabled = false;
            vehModel.innerHTML = `
                <option value="Model 1">Model X</option>
                <option value="Model 2">Model Y</option>
            `;
        });
    }

    // Name length counter
    const ownName = document.getElementById('own-name');
    const ownCounter = document.getElementById('own-name-counter');
    if(ownName) {
        ownName.addEventListener('input', () => {
            ownCounter.textContent = `${ownName.value.length} / 50`;
        });
    }

    // Dropzone Mock
    const dropzone = document.getElementById('lic-dropzone');
    if(dropzone) {
        dropzone.addEventListener('click', () => {
            dropzone.innerHTML = `
                <div class="dz-content" style="display: flex; align-items: center; gap: 12px;">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                    <div style="text-align: left;">
                        <span class="font-14 fw-500">driving_license_front.pdf</span><br>
                        <span class="font-13 muted">1.2 MB</span>
                    </div>
                </div>
            `;
            dropzone.style.borderColor = "var(--success)";
        });
    }

    // Plan Selection & Premium Calculation
    const planBtns = document.querySelectorAll('.plan-select-btn');
    const addonCbxs = document.querySelectorAll('.addon-cbx');
    const addonRows = document.querySelectorAll('.addon-row');
    
    let currentBaseAmount = 8450;
    
    function updatePremium() {
        let addonsTotal = 0;
        addonCbxs.forEach(cbx => {
            if(cbx.checked) {
                addonsTotal += parseInt(cbx.dataset.price);
            }
        });
        
        let gst = Math.round((currentBaseAmount + addonsTotal) * 0.18);
        let total = currentBaseAmount + addonsTotal + gst;

        document.getElementById('summ-base').textContent = `₹${currentBaseAmount.toLocaleString('en-IN')}`;
        document.getElementById('summ-addons').textContent = `₹${addonsTotal.toLocaleString('en-IN')}`;
        document.getElementById('summ-gst').textContent = `₹${gst.toLocaleString('en-IN')}`;
        
        // Count up animation implementation
        const totalEl = document.getElementById('summ-total');
        const startVal = parseInt(totalEl.textContent.replace(/\D/g, '')) || 0;
        animateValue(totalEl, startVal, total, 300);
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const val = Math.floor(progress * (end - start) + start);
            obj.innerHTML = `₹${val.toLocaleString('en-IN')}`;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerHTML = `₹${end.toLocaleString('en-IN')}`;
            }
        };
        window.requestAnimationFrame(step);
    }

    planBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Reset all
            document.querySelectorAll('.plan-card').forEach(c => c.classList.remove('active'));
            planBtns.forEach(b => { b.textContent = 'Select Plan'; b.className = 'btn-ghost full-btn plan-select-btn'; });
            
            // Set active
            const card = e.target.closest('.plan-card');
            card.classList.add('active');
            e.target.className = 'btn-primary full-btn plan-select-btn';
            e.target.textContent = 'Selected';
            
            // Update base amount calculation
            currentBaseAmount = parseInt(e.target.dataset.price);
            updatePremium();
        });
    });

    addonCbxs.forEach((cbx, idx) => {
        cbx.addEventListener('change', () => {
            if(cbx.checked) {
                addonRows[idx].classList.add('checked');
            } else {
                addonRows[idx].classList.remove('checked');
            }
            updatePremium();
        });
    });

    // Submit App
    const btnSubmitApp = document.getElementById('btn-submit-app');
    if(btnSubmitApp) {
        btnSubmitApp.addEventListener('click', () => {
            const makeSel = document.getElementById('veh-make');
            const modelSel = document.getElementById('veh-model');
            const yearSel = document.getElementById('veh-year');
            const regInput = document.getElementById('veh-reg');
            
            const make = (makeSel && makeSel.value) ? makeSel.value : 'Honda';
            const model = (modelSel && modelSel.value) ? modelSel.value : 'City';
            const year = (yearSel && yearSel.value) ? yearSel.value : '2021';
            let reg = (regInput && regInput.value) ? regInput.value.toUpperCase() : 'NEW APP';
            if (!reg) reg = 'NEW APP';
            
            const activePlanEl = document.querySelector('.plan-card.active .plan-name');
            const plan = activePlanEl ? activePlanEl.textContent : 'Comprehensive';
            
            localStorage.setItem('insurex_app_data', JSON.stringify({ make, model, year, reg, plan }));
            localStorage.setItem('insurex_has_app', 'true');
            // Trigger count up for fun if needed, but immediately jump to step 5.
            goToStep(5);
        });
    }

    // --- Screen 3: My Policies Tabs ---
    const pTabs = document.querySelectorAll('.tab-switcher .tab[data-ptab]');
    const pIndicator = document.querySelector('.tab-switcher .tab-indicator');
    const pViews = document.querySelectorAll('.policy-tab-view');

    pTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            pTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Move indicator
            pIndicator.style.width = `${tab.offsetWidth}px`;
            pIndicator.style.transform = `translateX(${tab.offsetLeft}px)`;
            
            pViews.forEach(v => v.classList.remove('active'));
            document.getElementById(`ptab-${tab.dataset.ptab}`).classList.add('active');
        });
    });
    // Init indicator
    if(pIndicator && pTabs.length > 0) {
        setTimeout(() => {
            pIndicator.style.width = `${pTabs[0].offsetWidth}px`;
        }, 50);
    }

    // --- Screen 5: Manage Policy Tabs ---
    const mTabs = document.querySelectorAll('.tab-switcher.flat-tabs .tab[data-mtab]');
    const mViews = document.querySelectorAll('.manage-tab-view');
    
    mTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            mTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            mViews.forEach(v => v.classList.remove('active'));
            document.getElementById(`mtab-${tab.dataset.mtab}`).classList.add('active');
        });
    });

    // Cancel logic
    const cancelInput = document.getElementById('cancel-confirm-input');
    const cancelBtn = document.getElementById('btn-confirm-cancel');
    if(cancelInput && cancelBtn) {
        cancelInput.addEventListener('input', () => {
            if (cancelInput.value === 'CANCEL') {
                cancelBtn.disabled = false;
            } else {
                cancelBtn.disabled = true;
            }
        });

        cancelBtn.addEventListener('click', () => {
            showToast('Policy POL-994821 cancelled', 'error');
            document.querySelector('[data-target=screen-dashboard]').click();
        });
    }
    
    const renewBtn = document.getElementById('btn-confirm-renew');
    if(renewBtn) {
        renewBtn.addEventListener('click', () => {
            showToast('Renewal successful. Policy active until 14 Apr 2027.', 'success');
            document.querySelector('[data-target=screen-policies]').click();
        });
    }

    const switchToggle = document.getElementById('toggle-switch-plan');
    if(switchToggle) {
        switchToggle.addEventListener('click', (e) => {
            e.preventDefault();
            const opts = document.getElementById('renew-plan-options');
            if(opts.classList.contains('hidden')) {
                opts.classList.remove('hidden');
                switchToggle.innerHTML = 'Cancel switch &uarr;';
            } else {
                opts.classList.add('hidden');
                switchToggle.innerHTML = 'Switch Plan? &darr;';
            }
        });
    }

    // --- Simple Datepicker Logic ---
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    function setupCalendar(inputId, wrapperId, popupId, minAgeYears = 0, noFuture = false) {
        const input = document.getElementById(inputId);
        const trigger = document.getElementById(wrapperId);
        const popup = document.getElementById(popupId);
        
        if(!input || !trigger || !popup) return;
        
        let currentDate = new Date();
        if(minAgeYears > 0) currentDate.setFullYear(currentDate.getFullYear() - minAgeYears);
        
        function renderCalendar() {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            
            let html = `
                <div style="display: flex; justify-content: space-between; margin-bottom: 16px; font-weight: 500; font-size: 14px;">
                    <button type="button" class="cal-nav prev-m" style="background: none; border: none; cursor: pointer;">&lt;</button>
                    <span>${months[month]} ${year}</span>
                    <button type="button" class="cal-nav next-m" style="background: none; border: none; cursor: pointer;">&gt;</button>
                </div>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; gap: 4px;">
                    <div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Su</div><div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Mo</div>
                    <div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Tu</div><div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">We</div>
                    <div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Th</div><div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Fr</div>
                    <div style="font-size: 11px; color: #9CA3AF; margin-bottom: 8px;">Sa</div>
            `;
            
            const firstDay = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const today = new Date();
            
            for(let i=0; i<firstDay; i++) html += `<div></div>`;

            for(let day=1; day <= daysInMonth; day++) {
                let cellDate = new Date(year, month, day);
                let disabled = false;
                
                if (minAgeYears > 0) {
                    const cutoff = new Date();
                    cutoff.setFullYear(cutoff.getFullYear() - minAgeYears);
                    if(cellDate > cutoff) disabled = true;
                }
                if (noFuture && cellDate > today) {
                    disabled = true;
                }
                
                let style = `aspect-ratio: 1; display: flex; align-items: center; justify-content: center; font-size: 13px; border-radius: 50%; font-family: 'DM Sans', sans-serif; cursor: pointer; color: ${disabled ? '#E5E7EB' : '#0D0D0D'};`;
                
                if(disabled) {
                    html += `<div style="${style} pointer-events: none;">${day}</div>`;
                } else {
                    html += `<div class="cal-day-btn" style="${style}" data-day="${day}" onmouseover="this.style.backgroundColor='#F3F4F6'" onmouseout="this.style.backgroundColor='transparent'">${day}</div>`;
                }
            }
            html += `</div>`;
            popup.innerHTML = html;
            
            popup.querySelector('.prev-m').onclick = (e) => { e.stopPropagation(); document.querySelectorAll('.cal-day-btn').forEach(b => b.onmouseout = null); currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); };
            popup.querySelector('.next-m').onclick = (e) => { e.stopPropagation(); document.querySelectorAll('.cal-day-btn').forEach(b => b.onmouseout = null); currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); };
            
            popup.querySelectorAll('.cal-day-btn').forEach(dayEl => {
                dayEl.onclick = (e) => {
                    e.stopPropagation();
                    const d = parseInt(dayEl.dataset.day);
                    input.value = `${String(d).padStart(2, '0')} ${months[month]} ${year}`;
                    popup.classList.remove('open');
                    
                    // Specific logic for License expiry check
                    if(inputId === 'lic-exp') {
                        const selDate = new Date(year, month, d);
                        const diffTime = Math.abs(selDate - new Date());
                        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                        if (selDate > new Date() && diffDays < 180) {
                            document.getElementById('lic-warn').classList.remove('hidden');
                        } else {
                            document.getElementById('lic-warn').classList.add('hidden');
                        }
                    }
                };
            });
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-calendar-popup').forEach(p => p.classList.remove('open'));
            renderCalendar();
            popup.classList.add('open');
        });
        document.addEventListener('click', (e) => {
            if(!popup.contains(e.target) && !trigger.contains(e.target)) popup.classList.remove('open');
        });
    }

    setupCalendar('own-dob', 'own-dob-trigger', 'calendar-own-dob', 18);
    setupCalendar('lic-issue', 'lic-issue-trigger', 'calendar-lic-issue', 0, true);
    setupCalendar('lic-exp', 'lic-exp-trigger', 'calendar-lic-exp');

    // Toast System
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.style.cssText = `background: white; border-radius: 8px; padding: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 500; border-left: 4px solid ${type === 'success' ? '#10B981' : '#EF4444'}; animation: slideInRight 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards; z-index: 10000; position: fixed; top: 24px; right: 24px; font-family: 'DM Sans', sans-serif;`;
        toast.innerHTML = `<span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOutRight 300ms ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // Inject keyframes globally for toasts if not in CSS
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes slideInRight { from { opacity: 0; transform: translateX(30px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeOutRight { from { opacity: 1; transform: translateX(0); } to { opacity: 0; transform: translateX(30px); } }
    `;
    document.head.appendChild(style);
});
