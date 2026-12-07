/**
 * CipherTrack by CipherSchools - Application Controller & State Engine
 * Multi-Campus Persistence, Real CSV Parsing, Activity Rings, Trend Analytics,
 * Bulk Operations, Inspector Drawer, Spotlight Search, & Audit Lock Workflow.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'ciphertrack_apple_platform_v4';

  function createInitialCampusState(uniKey) {
    const profile = UNIVERSITY_PROFILES[uniKey] || UNIVERSITY_PROFILES.lpu;
    const mentors = buildCampusMentors(uniKey);
    return {
      mentors,
      dispatchLogs: buildCampusDispatchLogs(uniKey, mentors),
      chatThreads: buildCampusChatThreads(uniKey, mentors),
      auditTrail: [],
      rulesActive: { 1: true, 2: true, 3: true },
      hourlyRateINR: profile.hourlyRateINR || 850,
      auditLocked: false,
      auditLockedAt: null
    };
  }

  function buildDefaultPlatformState() {
    const campuses = {};
    Object.keys(UNIVERSITY_PROFILES).forEach(key => {
      campuses[key] = createInitialCampusState(key);
    });
    return {
      selectedUniversity: 'lpu',
      theme: 'light',
      campuses
    };
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDefaultPlatformState();
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.campuses) return buildDefaultPlatformState();

      // Ensure all campus keys exist in case new partners were added
      Object.keys(UNIVERSITY_PROFILES).forEach(key => {
        if (!parsed.campuses[key] || !Array.isArray(parsed.campuses[key].mentors)) {
          parsed.campuses[key] = createInitialCampusState(key);
        }
      });
      return parsed;
    } catch (e) {
      return buildDefaultPlatformState();
    }
  }

  // Persistent multi-campus state + transient UI state
  let platformState = loadPersistedState();

  const uiState = {
    activeTab: 'tab-dashboard',
    activeExceptionFilter: 'all',
    reconcileFilterNeedsActionOnly: false,
    selectedMentorIds: new Set(),
    selectedMentorForModal: null,
    selectedDrawerMentorId: null,
    selectedSimMentorId: null,
    parsedImportRows: null,
    parsedFileName: ''
  };

  function getActiveCampus() {
    return platformState.campuses[platformState.selectedUniversity];
  }

  function getActiveProfile() {
    return UNIVERSITY_PROFILES[platformState.selectedUniversity] || UNIVERSITY_PROFILES.lpu;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(platformState));
    } catch (e) {
      // Ignore storage quota / restricted file:// mode errors gracefully
    }
  }

  // Escape HTML safely for user-edited inputs & CSV cells
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==========================================================================
  // DOM ELEMENT CACHE
  // ==========================================================================
  const dom = {
    tabs: document.querySelectorAll('.tab-btn'),
    panels: document.querySelectorAll('.tab-panel'),
    toastContainer: document.getElementById('toastContainer'),
    universitySelect: document.getElementById('universitySelect'),
    currentCampusLogo: document.getElementById('currentCampusLogo'),
    contextOpsLead: document.getElementById('contextOpsLead'),
    contextUniversityName: document.getElementById('contextUniversityName'),
    liveIstClock: document.getElementById('liveIstClock'),
    auditLockStatusPill: document.getElementById('auditLockStatusPill'),
    auditLockDot: document.getElementById('auditLockDot'),
    unresolvedAlert: document.getElementById('unresolvedAlert'),
    navExceptionBadge: document.getElementById('navExceptionBadge'),
    notificationPopover: document.getElementById('notificationPopover'),
    notificationPopoverList: document.getElementById('notificationPopoverList'),
    // Theme
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    themeIconSun: document.getElementById('themeIconSun'),
    // Hero & Rings
    heroCampusTag: document.getElementById('heroCampusTag'),
    heroHeadline: document.getElementById('heroHeadline'),
    heroCohortCount: document.getElementById('heroCohortCount'),
    dashboardUniName: document.getElementById('dashboardUniName'),
    heroProtectedINR: document.getElementById('heroProtectedINR'),
    heroAtRiskINR: document.getElementById('heroAtRiskINR'),
    ringVerifiedProgress: document.getElementById('ringVerifiedProgress'),
    ringPunctualityProgress: document.getElementById('ringPunctualityProgress'),
    ringExitProgress: document.getElementById('ringExitProgress'),
    ringCenterPct: document.getElementById('ringCenterPct'),
    ringLegendVerified: document.getElementById('ringLegendVerified'),
    ringLegendPunctuality: document.getElementById('ringLegendPunctuality'),
    ringLegendExit: document.getElementById('ringLegendExit'),
    // KPI Cards & Badges
    kpiTotalMentors: document.getElementById('kpiTotalMentors'),
    kpiVerifiedCount: document.getElementById('kpiVerifiedCount'),
    kpiVerifiedPct: document.getElementById('kpiVerifiedPct'),
    kpiExceptionsCount: document.getElementById('kpiExceptionsCount'),
    kpiExceptionsDetail: document.getElementById('kpiExceptionsDetail'),
    kpiComplianceScore: document.getElementById('kpiComplianceScore'),
    kpiComplianceBar: document.getElementById('kpiComplianceBar'),
    badgeDashboardCompliance: document.getElementById('badgeDashboardCompliance'),
    badgeReconciliationDiscrepancies: document.getElementById('badgeReconciliationDiscrepancies'),
    badgeRemindersActive: document.getElementById('badgeRemindersActive'),
    badgeExceptionsPending: document.getElementById('badgeExceptionsPending'),
    registryTotalCount: document.getElementById('registryTotalCount'),
    // Tables & Filters
    dashboardTableBody: document.getElementById('dashboardTableBody'),
    dashboardSearchInput: document.getElementById('dashboardSearchInput'),
    dashboardDeptFilter: document.getElementById('dashboardDeptFilter'),
    dashboardStatusFilter: document.getElementById('dashboardStatusFilter'),
    selectAllDashboardMentors: document.getElementById('selectAllDashboardMentors'),
    reconcileTableBody: document.getElementById('reconcileTableBody'),
    exceptionsTableBody: document.getElementById('exceptionsTableBody'),
    dispatchLogBody: document.getElementById('dispatchLogBody'),
    reportTableBody: document.getElementById('reportTableBody'),
    // Modals & Drawers
    reconcileModal: document.getElementById('reconcileModal'),
    excelImportModal: document.getElementById('excelImportModal'),
    manualEntryModal: document.getElementById('manualEntryModal'),
    addMentorModal: document.getElementById('addMentorModal'),
    auditReportModal: document.getElementById('auditReportModal'),
    spotlightModal: document.getElementById('spotlightModal'),
    spotlightSearchInput: document.getElementById('spotlightSearchInput'),
    spotlightResults: document.getElementById('spotlightResults'),
    mentorDrawerBackdrop: document.getElementById('mentorDrawerBackdrop'),
    floatingBulkDock: document.getElementById('floatingBulkDock'),
    bulkSelectedCount: document.getElementById('bulkSelectedCount'),
    // Simulator
    simTargetMentor: document.getElementById('simTargetMentor'),
    simPhoneSubStatus: document.getElementById('simPhoneSubStatus'),
    phoneChatThread: document.getElementById('phoneChatThread'),
    phoneQuickReplyInput: document.getElementById('phoneQuickReplyInput'),
    btnSendSimulatedReply: document.getElementById('btnSendSimulatedReply'),
    // Footer
    footerCampusDisplay: document.getElementById('footerCampusDisplay'),
    btnResetDemoFooter: document.getElementById('btnResetDemoFooter')
  };

  // ==========================================================================
  // CORE METRICS ENGINE (SHARED SINGLE SOURCE OF TRUTH)
  // ==========================================================================

  function computeCohortMetrics(campusKey = platformState.selectedUniversity) {
    const campus = platformState.campuses[campusKey];
    const profile = UNIVERSITY_PROFILES[campusKey] || UNIVERSITY_PROFILES.lpu;
    const mentors = campus.mentors;
    const total = mentors.length;

    let verified = 0;
    let reconciled = 0;
    let missingOut = 0;
    let missingIn = 0;
    let absent = 0;
    let onTimeCount = 0;
    let checkedInCount = 0;
    let lateCount = 0;
    let underHoursCount = 0;
    let verifiedHours = 0;
    let riskHours = 0;
    let fullHoursCoverage = 0;

    mentors.forEach(m => {
      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      if (pEval.status !== 'missing') {
        checkedInCount++;
        if (pEval.status === 'on_time') onTimeCount++;
        else if (pEval.status === 'late') lateCount++;
      }

      if (m.status === 'verified' || m.status === 'reconciled') {
        verified++;
        if (m.status === 'reconciled') reconciled++;
        const hrs = m.effectiveHours || computeEffectiveHours(m.checkIn, m.checkOut);
        verifiedHours += hrs;
        if (hrs >= 7.5) fullHoursCoverage++;
        else if (hrs > 0) underHoursCount++;
      } else if (m.status === 'missing_out') {
        missingOut++;
        riskHours += 4.0;
      } else if (m.status === 'missing_in') {
        missingIn++;
        riskHours += 4.0;
      } else if (m.status === 'absent') {
        absent++;
        riskHours += 8.0;
      }
    });

    const openExceptions = missingOut + missingIn + absent;
    const incompletePunches = missingOut + missingIn;
    const punctualityRate = checkedInCount > 0 ? (onTimeCount / checkedInCount) * 100 : 0;
    const verifiedPct = total > 0 ? (verified / total) * 100 : 0;
    const exitIntegrityPct = total > 0 ? ((total - missingOut - absent) / total) * 100 : 0;
    const hoursCoveragePct = total > 0 ? (fullHoursCoverage / total) * 100 : 0;

    const rate = Number(campus.hourlyRateINR) || profile.hourlyRateINR || 850;
    const protectedINR = verifiedHours * rate;
    const atRiskINR = riskHours * rate;

    return {
      total,
      verified,
      reconciled,
      missingOut,
      missingIn,
      absent,
      openExceptions,
      incompletePunches,
      onTimeCount,
      checkedInCount,
      lateCount,
      underHoursCount,
      punctualityRate,
      verifiedPct,
      exitIntegrityPct,
      hoursCoveragePct,
      verifiedHours,
      riskHours,
      rate,
      protectedINR,
      atRiskINR,
      slaTarget: profile.slaTarget || 85
    };
  }

  function formatCurrentTime() {
    const now = new Date();
    return formatMinutesTo12h(now.getHours() * 60 + now.getMinutes());
  }

  function updateISTClock() {
    if (!dom.liveIstClock) return;
    try {
      const now = new Date();
      const istTime = now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).toUpperCase();
      dom.liveIstClock.textContent = `${istTime} IST`;
    } catch (e) {
      dom.liveIstClock.textContent = `${formatCurrentTime()} IST`;
    }
  }

  // ==========================================================================
  // THEME & TOAST NOTIFICATIONS
  // ==========================================================================

  function applyTheme(theme, persist = true) {
    platformState.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', platformState.theme);
    if (dom.themeIconMoon && dom.themeIconSun) {
      dom.themeIconMoon.style.display = platformState.theme === 'dark' ? 'none' : 'block';
      dom.themeIconSun.style.display = platformState.theme === 'dark' ? 'block' : 'none';
    }
    if (persist) saveState();
  }

  function showToast(message, type = 'info') {
    if (!dom.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✓', warning: '!', danger: '✕', info: 'i' };

    toast.innerHTML = `
      <span style="font-weight:700; width:18px; text-align:center;">${icons[type] || 'i'}</span>
      <span>${escapeHtml(message)}</span>
    `;
    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 280ms ease, transform 280ms ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 280);
    }, 3600);
  }

  // ==========================================================================
  // UNIVERSITY CAMPUS SWITCHING & DEPARTMENT POPULATOR
  // ==========================================================================

  function populateDepartmentFilters() {
    const campus = getActiveCampus();
    const depts = Array.from(new Set(campus.mentors.map(m => m.dept))).sort();

    [dom.dashboardDeptFilter, document.getElementById('exceptionDeptFilter')].forEach(sel => {
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = '<option value="all">All Departments</option>' +
        depts.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      if (depts.includes(prev)) sel.value = prev;
    });
  }

  function updateUniversityCampus(uniKey, silent = false) {
    if (!UNIVERSITY_PROFILES[uniKey]) return;
    platformState.selectedUniversity = uniKey;
    uiState.selectedMentorIds.clear();
    updateBulkDock();

    const profile = getActiveProfile();
    const campus = getActiveCampus();

    if (dom.universitySelect) dom.universitySelect.value = uniKey;
    if (dom.currentCampusLogo) {
      dom.currentCampusLogo.src = profile.logo;
      dom.currentCampusLogo.alt = `${profile.name} Logo`;
    }
    if (dom.contextOpsLead) dom.contextOpsLead.textContent = profile.opsLead;
    if (dom.contextUniversityName) {
      dom.contextUniversityName.textContent = `${profile.name} (${profile.shortName}), ${profile.location}`;
    }
    if (dom.dashboardUniName) {
      dom.dashboardUniName.textContent = `${profile.name} (${profile.shortName})`;
    }
    if (dom.heroCampusTag) {
      dom.heroCampusTag.textContent = `${profile.shortName} • ${profile.location.split(',')[0].toUpperCase()}`;
    }
    if (dom.footerCampusDisplay) {
      dom.footerCampusDisplay.textContent = `${profile.name} (${profile.shortName}) • ${profile.address}`;
    }

    const slaCardUniName = document.getElementById('slaCardUniName');
    if (slaCardUniName) slaCardUniName.textContent = profile.name;

    const rule3Recipient = document.getElementById('rule3Recipient');
    if (rule3Recipient) rule3Recipient.textContent = `${profile.opsLead} (Ops Lead)`;

    const hourlyRateInput = document.getElementById('hourlyRateInput');
    if (hourlyRateInput) hourlyRateInput.value = campus.hourlyRateINR || profile.hourlyRateINR;

    // Ensure simulator points to a relevant mentor in this campus
    const simCandidate = campus.mentors.find(m => m.status !== 'verified') || campus.mentors[0];
    uiState.selectedSimMentorId = simCandidate ? simCandidate.id : null;

    populateDepartmentFilters();
    syncRuleToggleUI();
    recalculateMetrics();
    renderAllViews();
    saveState();

    if (!silent) {
      showToast(`Switched workspace to ${profile.name} (${profile.shortName})`, 'info');
    }
  }

  // ==========================================================================
  // RECALCULATE METRICS, HERO RINGS, SLA & POPOVER
  // ==========================================================================

  function setRingOffset(circleEl, circumference, pct) {
    if (!circleEl) return;
    const clamped = Math.max(0, Math.min(100, pct));
    circleEl.style.strokeDasharray = circumference.toFixed(2);
    circleEl.style.strokeDashoffset = (circumference * (1 - clamped / 100)).toFixed(2);
  }

  function recalculateMetrics() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const m = computeCohortMetrics();

    // Hero stage
    if (dom.heroCohortCount) dom.heroCohortCount.textContent = m.total;
    if (dom.heroProtectedINR) dom.heroProtectedINR.textContent = formatINR(m.protectedINR);
    if (dom.heroAtRiskINR) dom.heroAtRiskINR.textContent = formatINR(m.atRiskINR);

    // Activity Rings (Radii: 66, 51, 36)
    setRingOffset(dom.ringVerifiedProgress, 2 * Math.PI * 66, m.verifiedPct);
    setRingOffset(dom.ringPunctualityProgress, 2 * Math.PI * 51, m.punctualityRate);
    setRingOffset(dom.ringExitProgress, 2 * Math.PI * 36, m.exitIntegrityPct);

    if (dom.ringCenterPct) dom.ringCenterPct.textContent = `${Math.round(m.verifiedPct)}%`;
    if (dom.ringLegendVerified) dom.ringLegendVerified.textContent = `${m.verified} / ${m.total}`;
    if (dom.ringLegendPunctuality) dom.ringLegendPunctuality.textContent = `${m.punctualityRate.toFixed(1)}%`;
    if (dom.ringLegendExit) dom.ringLegendExit.textContent = `${m.exitIntegrityPct.toFixed(1)}%`;

    // KPI Cards
    if (dom.kpiTotalMentors) dom.kpiTotalMentors.textContent = m.total;
    if (dom.kpiVerifiedCount) dom.kpiVerifiedCount.innerHTML = `${m.verified} <span class="kpi-denominator">/ ${m.total}</span>`;
    if (dom.kpiVerifiedPct) dom.kpiVerifiedPct.textContent = `${m.verifiedPct.toFixed(1)}% Complete`;
    if (dom.kpiExceptionsCount) dom.kpiExceptionsCount.textContent = m.openExceptions;
    if (dom.kpiExceptionsDetail) {
      dom.kpiExceptionsDetail.textContent = `${m.missingOut} Missing Out • ${m.missingIn} Missing In • ${m.absent} Absent`;
    }
    if (dom.kpiComplianceScore) dom.kpiComplianceScore.textContent = `${m.punctualityRate.toFixed(1)}%`;
    if (dom.kpiComplianceBar) dom.kpiComplianceBar.style.width = `${m.punctualityRate.toFixed(1)}%`;
    if (dom.registryTotalCount) dom.registryTotalCount.textContent = m.total;

    // Nav & Tab Badges
    if (dom.badgeDashboardCompliance) dom.badgeDashboardCompliance.textContent = `${m.punctualityRate.toFixed(1)}% On-Time`;
    if (dom.badgeReconciliationDiscrepancies) dom.badgeReconciliationDiscrepancies.textContent = `${m.incompletePunches} Incomplete`;
    if (dom.badgeExceptionsPending) dom.badgeExceptionsPending.textContent = `${m.openExceptions} Exceptions`;
    if (dom.navExceptionBadge) {
      dom.navExceptionBadge.textContent = m.openExceptions;
      dom.navExceptionBadge.style.display = m.openExceptions > 0 ? 'inline-flex' : 'none';
    }

    // Active Rules Badge
    const activeRulesCount = Object.values(campus.rulesActive).filter(Boolean).length;
    if (dom.badgeRemindersActive) dom.badgeRemindersActive.textContent = `${activeRulesCount} Rules Active`;

    // Context Strip Lock / Exceptions Status
    if (dom.auditLockStatusPill && dom.unresolvedAlert && dom.auditLockDot) {
      if (campus.auditLocked) {
        dom.auditLockStatusPill.classList.add('locked');
        dom.auditLockDot.className = 'status-dot dot-green';
        dom.unresolvedAlert.textContent = `Audit Locked (${campus.auditLockedAt})`;
      } else {
        dom.auditLockStatusPill.classList.remove('locked');
        dom.auditLockDot.className = m.openExceptions === 0 ? 'status-dot dot-green' : 'status-dot dot-amber';
        dom.unresolvedAlert.textContent = m.openExceptions === 0
          ? 'All records verified • Ready to lock'
          : `${m.openExceptions} Mentors require action`;
      }
    }

    // Reconciliation Tab Stats
    const setElText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setElText('statRawPunchesCount', `${m.total} Mentor Records`);
    setElText('statUnpairedCount', `${m.incompletePunches} Incomplete Records`);
    setElText('statResolvedCount', `${campus.auditTrail.length} Resolved Today`);
    setElText('statPipelineAuditState', campus.auditLocked ? 'Signed & Locked ✓' : 'Auditable Status');
    setElText('reconcileNeedsActionCount', m.incompletePunches);
    setElText('reconcileAllCount', m.total);

    // Exception Category Counts
    const totalExceptionsTab = campus.mentors.filter(mentor => {
      const pEval = evaluatePunctuality(mentor.checkIn, mentor.scheduledClassTime || '09:30 AM');
      const isLate = pEval.status === 'late';
      const isMissing = mentor.status === 'missing_out' || mentor.status === 'missing_in' || mentor.status === 'absent';
      const isUnder = mentor.effectiveHours > 0 && mentor.effectiveHours < 7.5;
      return isLate || isMissing || isUnder;
    }).length;

    setElText('countAllExceptions', totalExceptionsTab);
    setElText('countLateArrivals', m.lateCount);
    setElText('countMissingOut', m.missingOut);
    setElText('countMissingIn', m.missingIn);
    setElText('countUnderHours', m.underHoursCount);
    setElText('countUnreported', m.absent);

    // SLA & Financial Governance (Tab 5)
    setElText('slaTargetBadge', `SLA Target: ${m.slaTarget}%`);
    setElText('slaPunctualityPct', `${m.punctualityRate.toFixed(1)}%`);
    setElText('slaExitIntegrityPct', `${m.exitIntegrityPct.toFixed(1)}%`);
    setElText('slaHoursCoveragePct', `${m.hoursCoveragePct.toFixed(1)}%`);

    updateStatusPill('slaPunctualityStatus', m.punctualityRate >= m.slaTarget, 'Within SLA', 'Below SLA');
    updateStatusPill('slaExitStatus', m.exitIntegrityPct >= 90, 'Healthy', 'Review Needed');
    updateStatusPill('slaCoverageStatus', m.hoursCoveragePct >= 80, 'On Track', 'Needs Review');

    const slaOverall = document.getElementById('slaOverallBadge');
    if (slaOverall) {
      const compliant = m.punctualityRate >= m.slaTarget && m.openExceptions <= 3;
      slaOverall.className = `badge ${compliant ? 'badge-success' : 'badge-warning'}`;
      slaOverall.textContent = compliant ? 'SLA Compliant' : 'Action Recommended';
    }

    setElText('billingRateLabel', formatINR(m.rate));
    setElText('kpiVerifiedHours', `${m.verifiedHours.toFixed(1)} hrs`);
    setElText('kpiProtectedAmount', formatINR(m.protectedINR));
    setElText('kpiBillingRisk', `${m.riskHours.toFixed(1)} hrs`);
    setElText('kpiRiskAmount', formatINR(m.atRiskINR));

    const slaInsight = document.getElementById('slaDynamicInsight');
    if (slaInsight) {
      slaInsight.innerHTML = `<strong>${escapeHtml(profile.shortName)} Telemetry:</strong> ${m.onTimeCount} of ${m.checkedInCount} checked-in mentors arrived before the 09:30 AM cutoff (${m.punctualityRate.toFixed(1)}%). ${m.lateCount} late arrival(s) detected.`;
    }

    const billingCallout = document.getElementById('billingCalloutText');
    if (billingCallout) {
      billingCallout.textContent = m.openExceptions > 0
        ? `Reconciling ${m.openExceptions} open exception(s) before 06:30 PM eliminates ${m.riskHours.toFixed(1)} hrs (${formatINR(m.atRiskINR)}) in billing ambiguity.`
        : `All ${m.total} mentor attendance punches are verified! 100% of ${formatINR(m.protectedINR)} campus stipend billing is protected.`;
    }

    // Dynamic Rule 3 Digest Preview
    const digestPreview = document.getElementById('rule3DigestPreview');
    if (digestPreview) {
      const lateNames = campus.mentors
        .filter(x => evaluatePunctuality(x.checkIn, x.scheduledClassTime).status === 'late')
        .map(x => x.name)
        .join(', ') || 'None';
      const absentNames = campus.mentors
        .filter(x => x.status === 'absent')
        .map(x => x.name)
        .join(', ') || 'None';
      digestPreview.textContent = `"[Digest] ${m.onTimeCount} on-time (<09:30 AM). Late: ${lateNames}. Absent: ${absentNames}."`;
    }

    renderNotificationPopover(campus.mentors);
  }

  function updateStatusPill(elId, isOk, okLabel, warnLabel) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.className = `sla-status pill ${isOk ? 'pill-success' : 'pill-warning'}`;
    el.textContent = isOk ? okLabel : warnLabel;
  }

  function renderNotificationPopover(mentors) {
    if (!dom.notificationPopoverList) return;
    const pending = mentors.filter(m => m.status === 'missing_out' || m.status === 'missing_in' || m.status === 'absent');
    if (pending.length === 0) {
      dom.notificationPopoverList.innerHTML = '<div class="empty-state" style="padding:18px;">No pending exceptions on campus.</div>';
      return;
    }

    dom.notificationPopoverList.innerHTML = pending.map(m => `
      <div class="popover-item">
        <div>
          <div class="popover-item-title">${escapeHtml(m.name)} (${escapeHtml(m.id)})</div>
          <div class="popover-item-sub">${escapeHtml(m.status.replace('_', ' ').toUpperCase())} • ${escapeHtml(m.classroom)}</div>
        </div>
        <button class="btn btn-primary btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Fix</button>
      </div>
    `).join('');
  }

  // ==========================================================================
  // RENDER: ALL VIEWS
  // ==========================================================================

  function renderAllViews() {
    renderDashboardTable();
    renderReconciliation();
    renderReminders();
    renderExceptions();
    renderAnalysis();
  }

  // ==========================================================================
  // RENDER: DASHBOARD TABLE + MULTI-SELECT BULK DOCK
  // ==========================================================================

  function renderDashboardTable() {
    if (!dom.dashboardTableBody) return;
    const campus = getActiveCampus();
    const searchTerm = (dom.dashboardSearchInput ? dom.dashboardSearchInput.value : '').trim().toLowerCase();
    const statusFilter = dom.dashboardStatusFilter ? dom.dashboardStatusFilter.value : 'all';
    const deptFilter = dom.dashboardDeptFilter ? dom.dashboardDeptFilter.value : 'all';

    const filtered = campus.mentors.filter(m => {
      const matchesSearch = !searchTerm ||
        m.name.toLowerCase().includes(searchTerm) ||
        m.id.toLowerCase().includes(searchTerm) ||
        m.dept.toLowerCase().includes(searchTerm) ||
        (m.classroom || '').toLowerCase().includes(searchTerm);

      if (!matchesSearch) return false;
      if (deptFilter !== 'all' && m.dept !== deptFilter) return false;

      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      if (statusFilter === 'all') return true;
      if (statusFilter === 'on_time') return pEval.status === 'on_time';
      if (statusFilter === 'late') return pEval.status === 'late';
      if (statusFilter === 'exception') {
        return m.status === 'missing_out' || m.status === 'missing_in' || m.status === 'absent' || pEval.status === 'late';
      }
      return m.status === statusFilter;
    });

    if (filtered.length === 0) {
      dom.dashboardTableBody.innerHTML = `
        <tr>
          <td colspan="10" class="empty-state">
            No mentors found matching current search or filter criteria.
          </td>
        </tr>
      `;
      return;
    }

    dom.dashboardTableBody.innerHTML = filtered.map(m => {
      let statusBadge = '';
      let rowClass = '';
      if (m.status === 'verified') {
        statusBadge = '<span class="pill pill-success">✓ Complete</span>';
      } else if (m.status === 'reconciled') {
        statusBadge = '<span class="pill pill-info">✓ Reconciled</span>';
        rowClass = 'row-reconciled';
      } else if (m.status === 'missing_out') {
        statusBadge = '<span class="pill pill-danger">Missing Out</span>';
        rowClass = 'row-exception';
      } else if (m.status === 'missing_in') {
        statusBadge = '<span class="pill pill-warning">Missing In</span>';
        rowClass = 'row-exception';
      } else if (m.status === 'absent') {
        statusBadge = '<span class="pill pill-danger">Absent</span>';
        rowClass = 'row-exception';
      }

      const isSelected = uiState.selectedMentorIds.has(m.id);
      if (isSelected) rowClass += ' row-selected';

      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      const inClass = m.checkIn.includes('--') ? 'stamp-missing' : 'stamp-in';
      const outClass = m.checkOut.includes('--') ? 'stamp-missing' : 'stamp-out';
      const needsFix = m.status === 'missing_out' || m.status === 'missing_in' || m.status === 'absent';

      return `
        <tr class="${rowClass}" onclick="window.app.openMentorDrawer('${escapeHtml(m.id)}')">
          <td class="cell-select" onclick="event.stopPropagation()">
            <input type="checkbox" class="apple-checkbox row-select-cb" data-mentor-id="${escapeHtml(m.id)}" ${isSelected ? 'checked' : ''} aria-label="Select ${escapeHtml(m.name)}">
          </td>
          <td class="cell-primary" data-label="Mentor">
            <div class="mentor-profile-cell">
              <div class="mentor-avatar">${escapeHtml(m.avatar)}</div>
              <div class="mentor-meta">
                <span class="mentor-name">${escapeHtml(m.name)}</span>
                <span class="mentor-id">${escapeHtml(m.id)}</span>
              </div>
            </div>
          </td>
          <td data-label="Department">${escapeHtml(m.dept)}</td>
          <td data-label="Class & Lab">
            <div class="class-time-tag">${escapeHtml(m.scheduledClassTime || '09:30 AM')}</div>
            <span class="class-room-sub">${escapeHtml(m.classroom || 'Campus Lab')}</span>
          </td>
          <td data-label="Check-In"><span class="stamp-tag ${inClass}">${escapeHtml(m.checkIn)}</span></td>
          <td data-label="Punctuality"><span class="pill ${pEval.badgeClass}">${escapeHtml(pEval.label)}</span></td>
          <td data-label="Check-Out"><span class="stamp-tag ${outClass}">${escapeHtml(m.checkOut)}</span></td>
          <td class="font-mono" data-label="Net Hours"><strong>${m.effectiveHours > 0 ? m.effectiveHours.toFixed(2) + 'h' : '0.00h'}</strong></td>
          <td data-label="Status">${statusBadge}</td>
          <td class="text-right cell-action" onclick="event.stopPropagation()">
            ${needsFix ? `
              <button class="btn btn-primary btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Reconcile</button>
            ` : `
              <button class="btn btn-outline btn-xs" onclick="window.app.openManualEntryForMentor('${escapeHtml(m.id)}')">Edit</button>
            `}
          </td>
        </tr>
      `;
    }).join('');

    // Wire row checkboxes
    document.querySelectorAll('.row-select-cb').forEach(cb => {
      cb.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-mentor-id');
        if (e.target.checked) uiState.selectedMentorIds.add(id);
        else uiState.selectedMentorIds.delete(id);
        updateBulkDock();
        renderDashboardTable();
      });
    });

    if (dom.selectAllDashboardMentors) {
      dom.selectAllDashboardMentors.checked = filtered.length > 0 && filtered.every(m => uiState.selectedMentorIds.has(m.id));
    }
  }

  function updateBulkDock() {
    if (!dom.floatingBulkDock || !dom.bulkSelectedCount) return;
    const count = uiState.selectedMentorIds.size;
    dom.bulkSelectedCount.textContent = count;
    if (count > 0) {
      dom.floatingBulkDock.classList.add('visible');
      dom.floatingBulkDock.setAttribute('aria-hidden', 'false');
    } else {
      dom.floatingBulkDock.classList.remove('visible');
      dom.floatingBulkDock.setAttribute('aria-hidden', 'true');
    }
  }

  // ==========================================================================
  // RENDER: RECONCILIATION TAB
  // ==========================================================================

  function renderReconciliation() {
    if (!dom.reconcileTableBody) return;
    const campus = getActiveCampus();

    let mentorsToShow = campus.mentors;
    if (uiState.reconcileFilterNeedsActionOnly) {
      mentorsToShow = mentorsToShow.filter(m => m.status === 'missing_out' || m.status === 'missing_in' || m.status === 'absent');
    }

    if (mentorsToShow.length === 0) {
      dom.reconcileTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-state">
            All mentor attendance entries for this campus have been matched and reconciled.
          </td>
        </tr>
      `;
    } else {
      dom.reconcileTableBody.innerHTML = mentorsToShow.map(m => {
        const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
        let suggestion = m.evidence || 'Verified shift attendance';
        let statusBadge = '<span class="badge badge-success">Clean Match</span>';
        let actionBtn = `<button class="btn btn-outline btn-xs" onclick="window.app.openManualEntryForMentor('${escapeHtml(m.id)}')">Edit</button>`;

        if (m.status === 'missing_out') {
          statusBadge = '<span class="badge badge-danger">Missing Out</span>';
          actionBtn = `<button class="btn btn-primary btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Reconcile</button>`;
        } else if (m.status === 'missing_in') {
          statusBadge = '<span class="badge badge-warning">Missing In</span>';
          actionBtn = `<button class="btn btn-primary btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Reconcile</button>`;
        } else if (m.status === 'absent') {
          statusBadge = '<span class="badge badge-neutral">Absent</span>';
          actionBtn = `<button class="btn btn-secondary btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Log Excuse</button>`;
        } else if (m.status === 'reconciled') {
          statusBadge = '<span class="badge badge-info">Reconciled</span>';
          actionBtn = `<button class="btn btn-outline btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">Adjust</button>`;
        }

        return `
          <tr class="${m.status.includes('missing') ? 'row-exception' : ''}" onclick="window.app.openMentorDrawer('${escapeHtml(m.id)}')">
            <td class="cell-primary" data-label="Mentor">
              <div class="mentor-profile-cell">
                <div class="mentor-avatar">${escapeHtml(m.avatar)}</div>
                <div class="mentor-meta">
                  <span class="mentor-name">${escapeHtml(m.name)}</span>
                  <span class="mentor-id">${escapeHtml(m.id)} • ${escapeHtml(m.dept)}</span>
                </div>
              </div>
            </td>
            <td data-label="Class & Lab">
              <strong>${escapeHtml(m.scheduledClassTime || '09:30 AM')}</strong><br>
              <small class="text-muted">${escapeHtml(m.classroom)}</small>
            </td>
            <td data-label="Check-In"><span class="stamp-tag ${m.checkIn.includes('--') ? 'stamp-missing' : 'stamp-in'}">${escapeHtml(m.checkIn)}</span></td>
            <td data-label="Punctuality"><span class="pill ${pEval.badgeClass}">${escapeHtml(pEval.label)}</span></td>
            <td data-label="Check-Out"><span class="stamp-tag ${m.checkOut.includes('--') ? 'stamp-missing' : 'stamp-out'}">${escapeHtml(m.checkOut)}</span></td>
            <td class="cell-wide" data-label="Evidence"><small style="color:var(--text-secondary); max-width:250px; display:inline-block;">${escapeHtml(suggestion)}</small></td>
            <td data-label="Status">${statusBadge}</td>
            <td class="text-right cell-action" onclick="event.stopPropagation()">${actionBtn}</td>
          </tr>
        `;
      }).join('');
    }

    renderAuditTrail();
  }

  function renderAuditTrail() {
    const timeline = document.getElementById('auditTimeline');
    const badge = document.getElementById('auditCountBadge');
    const campus = getActiveCampus();
    if (!timeline) return;

    if (badge) {
      badge.textContent = `${campus.auditTrail.length} action${campus.auditTrail.length === 1 ? '' : 's'} logged today`;
    }

    if (campus.auditTrail.length === 0) {
      timeline.innerHTML = `
        <div class="empty-state">
          No adjustments logged yet for this campus. Click "Reconcile" on any incomplete record or import a sheet to begin building the audit trail.
        </div>
      `;
      return;
    }

    timeline.innerHTML = campus.auditTrail.map(entry => `
      <div class="audit-entry">
        <div class="audit-icon">✓</div>
        <div class="audit-content">
          <div class="audit-header-line">
            <span class="audit-actor">${escapeHtml(entry.actor)} → <strong>${escapeHtml(entry.mentorName)} (${escapeHtml(entry.mentorId)})</strong></span>
            <span class="audit-time">${escapeHtml(entry.timestamp)}</span>
          </div>
          <div class="audit-reason">
            <strong>${escapeHtml(entry.method)}:</strong> ${escapeHtml(entry.adjustment)} — "${escapeHtml(entry.note)}"
          </div>
        </div>
      </div>
    `).join('');
  }

  // ==========================================================================
  // RENDER: AUTOMATED REMINDERS & iPHONE 16 PRO SIMULATOR
  // ==========================================================================

  function syncRuleToggleUI() {
    const campus = getActiveCampus();
    [1, 2, 3].forEach(num => {
      const toggle = document.getElementById(`ruleToggle${num}`);
      const card = document.getElementById(`ruleCard${num}`);
      const active = campus.rulesActive[num] !== false;
      if (toggle) toggle.checked = active;
      if (card) card.classList.toggle('rule-paused', !active);
    });
  }

  function renderReminders() {
    const campus = getActiveCampus();
    renderDispatchLogTable();
    populateSimulatorDropdown();
    renderSimulatorChat();

    // Update live rule dispatch counters
    const r1Count = campus.dispatchLogs.filter(l => l.triggerType.includes('Pre-Class')).length;
    const r2Count = campus.dispatchLogs.filter(l => l.triggerType.includes('Sign-Out')).length;
    const r1El = document.getElementById('rule1SentCount');
    const r2El = document.getElementById('rule2SentCount');
    if (r1El) r1El.textContent = `${r1Count} alert${r1Count === 1 ? '' : 's'}`;
    if (r2El) r2El.textContent = `${r2Count} alert${r2Count === 1 ? '' : 's'}`;
  }

  function renderDispatchLogTable() {
    if (!dom.dispatchLogBody) return;
    const campus = getActiveCampus();

    dom.dispatchLogBody.innerHTML = campus.dispatchLogs.map(item => `
      <tr>
        <td class="font-mono" data-label="Time" style="font-size:0.74rem; white-space:nowrap;">${escapeHtml(item.time)}</td>
        <td class="cell-primary" data-label="Recipient"><strong>${escapeHtml(item.mentorName)}</strong><br><small class="text-muted font-mono">${escapeHtml(item.mentorId)}</small></td>
        <td class="cell-wide" data-label="Trigger">
          <span class="badge badge-info">${escapeHtml(item.triggerType)}</span><br>
          <small class="text-muted">${escapeHtml(item.channel)}</small>
        </td>
        <td data-label="Status"><span class="pill ${item.status === 'Replied' ? 'pill-info' : 'pill-success'}">${escapeHtml(item.status)}</span></td>
        <td class="cell-wide" data-label="Reply"><small style="color:var(--text-secondary); line-height:1.35; display:block;">${escapeHtml(item.reply)}</small></td>
      </tr>
    `).join('');

    const countBadge = document.getElementById('dispatchTotalCountBadge');
    if (countBadge) countBadge.textContent = `${campus.dispatchLogs.length} Dispatched`;
  }

  function populateSimulatorDropdown() {
    if (!dom.simTargetMentor) return;
    const campus = getActiveCampus();

    const prioritized = campus.mentors.filter(m => m.status !== 'verified');
    const list = prioritized.length > 0 ? prioritized : campus.mentors.slice(0, 6);

    if (!uiState.selectedSimMentorId || !campus.mentors.some(m => m.id === uiState.selectedSimMentorId)) {
      uiState.selectedSimMentorId = list[0] ? list[0].id : null;
    }

    dom.simTargetMentor.innerHTML = list.map(m => `
      <option value="${escapeHtml(m.id)}" ${m.id === uiState.selectedSimMentorId ? 'selected' : ''}>
        ${escapeHtml(m.name)} (${escapeHtml(m.id)}) • ${escapeHtml(m.status.replace('_', ' ').toUpperCase())}
      </option>
    `).join('');
  }

  function renderSimulatorChat() {
    if (!dom.phoneChatThread) return;
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const mentor = campus.mentors.find(m => m.id === uiState.selectedSimMentorId);

    if (dom.simPhoneSubStatus && mentor) {
      dom.simPhoneSubStatus.textContent = `${mentor.name} • ${profile.shortName}`;
    }

    const thread = campus.chatThreads[uiState.selectedSimMentorId] || [
      {
        sender: 'bot',
        text: mentor
          ? `Hi ${mentor.name}! CipherTrack ${profile.shortName} bot active for ${mentor.classroom}.`
          : 'CipherSchools mentor reminder desk is active.',
        time: '09:00 AM'
      }
    ];

    dom.phoneChatThread.innerHTML = thread.map(msg => `
      <div class="chat-bubble ${msg.sender}">
        <p>${escapeHtml(msg.text)}</p>
        <div class="chat-meta">
          <span>${escapeHtml(msg.time)}</span>
          ${msg.sender === 'bot' ? '<span>✓✓</span>' : ''}
        </div>
      </div>
    `).join('');

    dom.phoneChatThread.scrollTop = dom.phoneChatThread.scrollHeight;
  }

  // ==========================================================================
  // RENDER: EXCEPTIONS TAB
  // ==========================================================================

  function renderExceptions() {
    if (!dom.exceptionsTableBody) return;
    const campus = getActiveCampus();

    const deptFilterEl = document.getElementById('exceptionDeptFilter');
    const resFilterEl = document.getElementById('exceptionResolutionFilter');
    const deptFilter = deptFilterEl ? deptFilterEl.value : 'all';
    const resolutionFilter = resFilterEl ? resFilterEl.value : 'all';

    const exceptionsList = campus.mentors.filter(m => {
      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      const isLate = pEval.status === 'late';
      const isMissing = m.status === 'missing_out' || m.status === 'missing_in' || m.status === 'absent';
      const isUnder = m.effectiveHours > 0 && m.effectiveHours < 7.5;

      if (!(isLate || isMissing || isUnder)) return false;

      if (uiState.activeExceptionFilter !== 'all') {
        if (uiState.activeExceptionFilter === 'late_arrival' && !isLate) return false;
        if (uiState.activeExceptionFilter === 'missing_out' && m.status !== 'missing_out') return false;
        if (uiState.activeExceptionFilter === 'missing_in' && m.status !== 'missing_in') return false;
        if (uiState.activeExceptionFilter === 'unreported' && m.status !== 'absent') return false;
        if (uiState.activeExceptionFilter === 'under_hours' && !isUnder) return false;
      }

      if (deptFilter !== 'all' && m.dept !== deptFilter) return false;
      if (resolutionFilter === 'pending' && (m.status === 'reconciled' || m.status === 'verified')) return false;
      if (resolutionFilter === 'resolved' && m.status !== 'reconciled' && m.status !== 'verified') return false;

      return true;
    });

    if (exceptionsList.length === 0) {
      dom.exceptionsTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="empty-state">No exceptions found matching active filter parameters.</td>
        </tr>
      `;
      return;
    }

    dom.exceptionsTableBody.innerHTML = exceptionsList.map((m, idx) => {
      const excId = `EXC-${String(idx + 101).padStart(3, '0')}`;
      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');

      let category = 'Missing Check-Out';
      let severity = '<span class="badge badge-danger">High Risk</span>';
      if (m.status === 'missing_in') {
        category = 'Missing Check-In';
        severity = '<span class="badge badge-warning">Medium Risk</span>';
      } else if (m.status === 'absent') {
        category = 'Zero Touch Attendance';
        severity = '<span class="badge badge-danger">Critical</span>';
      } else if (pEval.status === 'late') {
        category = `Late Arrival (> ${m.scheduledClassTime || '09:30 AM'})`;
        severity = '<span class="badge badge-warning">Punctuality</span>';
      } else if (m.effectiveHours > 0 && m.effectiveHours < 7.5) {
        category = 'Under-Hours Shift';
        severity = '<span class="badge badge-info">Low</span>';
      }

      let resStatus = '<span class="pill pill-danger">Action Required</span>';
      if (m.status === 'reconciled') resStatus = '<span class="pill pill-success">Reconciled</span>';
      else if (m.status === 'verified') resStatus = '<span class="pill pill-info">Logged &amp; Verified</span>';

      return `
        <tr onclick="window.app.openMentorDrawer('${escapeHtml(m.id)}')">
          <td class="font-mono" data-label="Exception ID" style="font-weight:700;">${excId}</td>
          <td class="cell-primary" data-label="Mentor"><strong>${escapeHtml(m.name)}</strong><br><small class="text-muted">${escapeHtml(m.id)}</small></td>
          <td data-label="Class & Lab"><strong>${escapeHtml(m.scheduledClassTime || '09:30 AM')}</strong><br><small class="text-muted">${escapeHtml(m.classroom)}</small></td>
          <td class="font-mono" data-label="Punches"><small>IN: <strong>${escapeHtml(m.checkIn)}</strong><br>OUT: <strong>${escapeHtml(m.checkOut)}</strong></small></td>
          <td class="cell-wide" data-label="Variance"><strong>${escapeHtml(category)}</strong><br><small>${escapeHtml(pEval.label)}</small></td>
          <td data-label="Severity">${severity}</td>
          <td data-label="Status">${resStatus}</td>
          <td class="text-right cell-action" onclick="event.stopPropagation()">
            <button class="btn ${m.status === 'reconciled' ? 'btn-outline' : 'btn-primary'} btn-xs" onclick="window.app.openReconcileModal('${escapeHtml(m.id)}')">
              ${m.status === 'reconciled' ? 'Inspect' : 'Regularize'}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // ==========================================================================
  // RENDER: INTELLIGENCE & SLA TRENDS (100% DYNAMIC)
  // ==========================================================================

  function renderAnalysis() {
    renderDynamicArrivalBars();
    renderWeeklyTrendSVG();
    renderDynamicCauses();
    renderAllCampusComparison();
  }

  function renderDynamicArrivalBars() {
    const container = document.getElementById('punchHourlyBars');
    if (!container) return;
    const campus = getActiveCampus();

    const buckets = [
      { slot: '< 09:00', onTime: 0, late: 0, missing: 0 },
      { slot: '09:00–14', onTime: 0, late: 0, missing: 0 },
      { slot: '09:15–30', onTime: 0, late: 0, missing: 0 },
      { slot: '09:31–45', onTime: 0, late: 0, missing: 0 },
      { slot: '> 09:45', onTime: 0, late: 0, missing: 0 },
      { slot: 'Missing', onTime: 0, late: 0, missing: 0 }
    ];

    campus.mentors.forEach(m => {
      const mins = parseTimeToMinutes(m.checkIn);
      const schedMins = parseTimeToMinutes(m.scheduledClassTime || '09:30 AM') ?? 570;
      if (mins === null) {
        buckets[5].missing++;
      } else if (mins < 540) {
        buckets[0].onTime++;
      } else if (mins < 555) {
        buckets[1].onTime++;
      } else if (mins <= schedMins) {
        buckets[2].onTime++;
      } else if (mins <= 585) {
        buckets[3].late++;
      } else {
        buckets[4].late++;
      }
    });

    const maxCount = Math.max(1, ...buckets.map(b => b.onTime + b.late + b.missing));

    container.innerHTML = buckets.map(item => {
      const total = item.onTime + item.late + item.missing;
      const heightPx = total === 0 ? 10 : Math.max(22, Math.round((total / maxCount) * 140));
      const onTimePct = total > 0 ? (item.onTime / total) * 100 : 0;
      const latePct = total > 0 ? (item.late / total) * 100 : 0;
      const gapPct = total > 0 ? (item.missing / total) * 100 : 0;

      return `
        <div class="timeline-bar-col">
          <span class="bar-count-label">${total}</span>
          <div class="bar-stack" style="height: ${heightPx}px;">
            <div class="bar-segment in-bar" style="height: ${onTimePct}%;"></div>
            <div class="bar-segment late-bar" style="height: ${latePct}%;"></div>
            <div class="bar-segment gap-bar" style="height: ${gapPct}%;"></div>
          </div>
          <span class="bar-time-label">${item.slot}</span>
        </div>
      `;
    }).join('');
  }

  function renderWeeklyTrendSVG() {
    const container = document.getElementById('weeklyTrendChart');
    if (!container) return;

    const profile = getActiveProfile();
    const metrics = computeCohortMetrics();
    const points = (profile.weeklyTrend || []).map(item => ({
      day: item.day,
      punctuality: item.punctuality === null ? metrics.punctualityRate : item.punctuality,
      exitIntegrity: item.exitIntegrity === null ? metrics.exitIntegrityPct : item.exitIntegrity
    }));

    const W = 600;
    const H = 180;
    const padL = 36;
    const padR = 20;
    const padT = 18;
    const padB = 28;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    const xPos = idx => padL + (idx / Math.max(1, points.length - 1)) * chartW;
    const scaleY = val => {
      const clamped = Math.max(50, Math.min(100, val));
      return padT + ((100 - clamped) / 50) * chartH;
    };

    const pLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${scaleY(p.punctuality).toFixed(1)}`).join(' ');
    const eLine = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${scaleY(p.exitIntegrity).toFixed(1)}`).join(' ');
    const pArea = `${pLine} L ${xPos(points.length - 1).toFixed(1)} ${H - padB} L ${xPos(0).toFixed(1)} ${H - padB} Z`;

    container.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="appleBlueArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--apple-blue)" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="var(--apple-blue)" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <!-- Gridlines -->
        ${[50, 75, 100].map(v => `
          <line x1="${padL}" y1="${scaleY(v)}" x2="${W - padR}" y2="${scaleY(v)}" stroke="var(--border-subtle)" stroke-dasharray="3 3"/>
          <text x="4" y="${scaleY(v) + 4}" fill="var(--text-muted)" font-size="10" font-family="var(--font-mono)">${v}%</text>
        `).join('')}

        <!-- Area & Lines -->
        <path d="${pArea}" fill="url(#appleBlueArea)"/>
        <path d="${eLine}" fill="none" stroke="var(--apple-green-bright)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${pLine}" fill="none" stroke="var(--apple-blue)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Data Dots & Labels -->
        ${points.map((p, i) => `
          <circle cx="${xPos(i)}" cy="${scaleY(p.exitIntegrity)}" r="3" fill="var(--apple-green-bright)"/>
          <circle cx="${xPos(i)}" cy="${scaleY(p.punctuality)}" r="4" fill="var(--bg-card)" stroke="var(--apple-blue)" stroke-width="2"/>
          <text x="${xPos(i)}" y="${H - 8}" text-anchor="middle" fill="${i === points.length - 1 ? 'var(--apple-blue)' : 'var(--text-muted)'}" font-size="10" font-weight="${i === points.length - 1 ? '700' : '500'}">${p.day}</text>
        `).join('')}
      </svg>
    `;
  }

  function renderDynamicCauses() {
    const container = document.getElementById('dynamicCausesContainer');
    if (!container) return;
    const campus = getActiveCampus();

    const buckets = [
      { key: 'signout', label: 'Forgot manual / paper evening sign-out after lab', color: 'bg-danger', count: 0 },
      { key: 'transit', label: 'Highway transit / commute delay (> 09:30 AM arrival)', color: 'bg-amber', count: 0 },
      { key: 'coord', label: 'Missing morning punch / academic coordination meeting', color: 'bg-info', count: 0 },
      { key: 'leave', label: 'Unscheduled absence / pending leave verification', color: 'bg-muted', count: 0 }
    ];

    campus.mentors.forEach(m => {
      const ev = (m.evidence || '').toLowerCase();
      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      if (m.status === 'missing_out' || ev.includes('checkout') || ev.includes('sign-out')) {
        buckets[0].count++;
      } else if (pEval.status === 'late' || ev.includes('transit') || ev.includes('traffic')) {
        buckets[1].count++;
      } else if (m.status === 'missing_in' || ev.includes('meeting') || ev.includes('forgot')) {
        buckets[2].count++;
      } else if (m.status === 'absent' || ev.includes('leave')) {
        buckets[3].count++;
      }
    });

    const totalCases = Math.max(1, buckets.reduce((acc, b) => acc + b.count, 0));

    container.innerHTML = buckets.map(b => {
      const pct = Math.round((b.count / totalCases) * 100);
      return `
        <div class="cause-bar-row">
          <div class="cause-label-group">
            <span>${escapeHtml(b.label)}</span>
            <span class="font-mono">${pct}% (${b.count} case${b.count === 1 ? '' : 's'})</span>
          </div>
          <div class="progress-bar-wrap">
            <div class="progress-bar-fill ${b.color}" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderAllCampusComparison() {
    const tbody = document.getElementById('allCampusComparisonBody');
    if (!tbody) return;

    tbody.innerHTML = Object.keys(UNIVERSITY_PROFILES).map(key => {
      const prof = UNIVERSITY_PROFILES[key];
      const campus = platformState.campuses[key];
      const metrics = computeCohortMetrics(key);
      const isCurrent = key === platformState.selectedUniversity;

      return `
        <tr class="${isCurrent ? 'row-selected' : ''}" onclick="window.app.switchCampus('${key}')">
          <td>
            <div class="mentor-profile-cell">
              <img src="${prof.logo}" alt="${prof.shortName}" style="width:24px; height:18px; object-fit:contain;">
              <div>
                <strong>${escapeHtml(prof.shortName)}</strong>
                <div class="class-room-sub">${escapeHtml(prof.location)}</div>
              </div>
            </div>
          </td>
          <td class="font-mono">${metrics.total}</td>
          <td><span class="pill ${metrics.punctualityRate >= prof.slaTarget ? 'pill-success' : 'pill-warning'}">${metrics.punctualityRate.toFixed(1)}%</span></td>
          <td class="font-mono">${metrics.openExceptions}</td>
          <td>
            ${campus.auditLocked
          ? '<span class="pill pill-success">Locked</span>'
          : '<span class="pill pill-info">Live</span>'}
          </td>
        </tr>
      `;
    }).join('');
  }

  // ==========================================================================
  // MENTOR INSPECTOR SLIDE-OVER DRAWER
  // ==========================================================================

  function openMentorDrawer(mentorId) {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const mentor = campus.mentors.find(m => m.id === mentorId);
    if (!mentor || !dom.mentorDrawerBackdrop) return;

    uiState.selectedDrawerMentorId = mentorId;
    const pEval = evaluatePunctuality(mentor.checkIn, mentor.scheduledClassTime || '09:30 AM');

    document.getElementById('drawerAvatar').textContent = mentor.avatar;
    document.getElementById('drawerMentorName').textContent = mentor.name;
    document.getElementById('drawerMentorMeta').textContent = `${mentor.id} • ${mentor.dept} • ${profile.shortName}`;

    const shiftFillPct = mentor.effectiveHours > 0 ? Math.min(100, (mentor.effectiveHours / 8) * 100) : (mentor.checkIn.includes('--') ? 0 : 48);
    const mentorAudit = campus.auditTrail.filter(a => a.mentorId === mentor.id);
    const chatCount = (campus.chatThreads[mentor.id] || []).length;

    document.getElementById('drawerBodyContent').innerHTML = `
      <div class="drawer-section">
        <div class="drawer-section-title">Shift &amp; Punctuality Overview</div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="pill ${pEval.badgeClass}">${escapeHtml(pEval.label)}</span>
          <span class="font-mono" style="font-weight:700;">${mentor.effectiveHours > 0 ? mentor.effectiveHours.toFixed(2) + ' hrs' : 'Pending'}</span>
        </div>
        <div class="shift-track-bar">
          <div class="shift-track-fill" style="width:${shiftFillPct}%;"></div>
        </div>
        <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:var(--text-secondary);" class="font-mono">
          <span>IN: ${escapeHtml(mentor.checkIn)}</span>
          <span>CUTOFF: ${escapeHtml(mentor.scheduledClassTime)}</span>
          <span>OUT: ${escapeHtml(mentor.checkOut)}</span>
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-section-title">Campus Deployment</div>
        <div style="display:grid; gap:6px; font-size:0.8rem;">
          <div><strong>Lab / Classroom:</strong> ${escapeHtml(mentor.classroom)}</div>
          <div><strong>Phone / WhatsApp:</strong> <span class="font-mono">${escapeHtml(mentor.phone)}</span></div>
          <div><strong>Data Source:</strong> ${escapeHtml(mentor.source || 'Manual')}</div>
          <div><strong>Verification Evidence:</strong> ${escapeHtml(mentor.evidence || 'None logged')}</div>
        </div>
      </div>

      <div class="drawer-section">
        <div class="drawer-section-title">Communication &amp; Audit Activity</div>
        <div style="font-size:0.78rem; color:var(--text-secondary); margin-bottom:8px;">
          WhatsApp messages logged today: <strong>${chatCount}</strong> • Audit entries: <strong>${mentorAudit.length}</strong>
        </div>
        ${mentorAudit.length > 0 ? mentorAudit.slice(0, 3).map(a => `
          <div style="font-size:0.74rem; padding:6px 8px; border-radius:6px; background:var(--bg-card); border:0.5px solid var(--border-subtle); margin-top:6px;">
            <strong>${escapeHtml(a.adjustment)}</strong> (${escapeHtml(a.timestamp)})<br>
            <span class="text-muted">${escapeHtml(a.note)}</span>
          </div>
        `).join('') : '<div style="font-size:0.75rem; color:var(--text-muted);">No manual adjustments recorded for this mentor yet.</div>'}
      </div>
    `;

    dom.mentorDrawerBackdrop.classList.add('open');
    dom.mentorDrawerBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeMentorDrawer() {
    if (!dom.mentorDrawerBackdrop) return;
    dom.mentorDrawerBackdrop.classList.remove('open');
    dom.mentorDrawerBackdrop.setAttribute('aria-hidden', 'true');
  }

  // ==========================================================================
  // SPOTLIGHT COMMAND PALETTE (⌘K)
  // ==========================================================================

  function openSpotlight() {
    if (!dom.spotlightModal) return;
    dom.spotlightModal.classList.add('open');
    if (dom.spotlightSearchInput) {
      dom.spotlightSearchInput.value = '';
      renderSpotlightResults('');
      setTimeout(() => dom.spotlightSearchInput.focus(), 50);
    }
  }

  function closeSpotlight() {
    if (dom.spotlightModal) dom.spotlightModal.classList.remove('open');
  }

  function renderSpotlightResults(query) {
    if (!dom.spotlightResults) return;
    const q = (query || '').trim().toLowerCase();
    const campus = getActiveCampus();

    const commands = [
      { label: 'Import Campus CSV Sheet', sub: 'Upload real attendance spreadsheet', cat: 'Action', run: () => openExcelImportModal() },
      { label: 'Log Manual Mentor Punch', sub: 'Record or edit check-in/out', cat: 'Action', run: () => openManualEntryModal() },
      { label: 'Auto-Suggest Timetable Matches', sub: 'Reconcile all missing punches automatically', cat: 'Action', run: () => autoPairAllCandidates() },
      { label: 'Open Official Audit Report', sub: 'Print / Lock University Governance Document', cat: 'Report', run: () => openAuditReportModal() },
      { label: 'Switch Campus: LPU', sub: 'Lovely Professional University', cat: 'Campus', run: () => updateUniversityCampus('lpu') },
      { label: 'Switch Campus: Chandigarh University', sub: 'CU Mohali', cat: 'Campus', run: () => updateUniversityCampus('cu') },
      { label: 'Switch Campus: Chitkara University', sub: 'Chitkara Rajpura', cat: 'Campus', run: () => updateUniversityCampus('chitkara') },
      { label: 'Switch Campus: Thapar Institute', sub: 'TIET Patiala', cat: 'Campus', run: () => updateUniversityCampus('thapar') }
    ];

    const matchedCommands = commands.filter(c => !q || c.label.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));
    const matchedMentors = campus.mentors
      .filter(m => !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q) || m.dept.toLowerCase().includes(q) || (m.classroom || '').toLowerCase().includes(q))
      .slice(0, 7)
      .map(m => ({
        label: `${m.name} (${m.id})`,
        sub: `${m.dept} • ${m.classroom} • Status: ${m.status.replace('_', ' ')}`,
        cat: 'Mentor',
        run: () => openMentorDrawer(m.id)
      }));

    const combined = [...matchedMentors, ...matchedCommands].slice(0, 10);
    if (combined.length === 0) {
      dom.spotlightResults.innerHTML = '<div class="empty-state">No matching mentors or commands.</div>';
      return;
    }

    dom.spotlightResults.innerHTML = combined.map((item, idx) => `
      <div class="spotlight-item" data-spotlight-idx="${idx}">
        <div>
          <div class="spotlight-item-main">${escapeHtml(item.label)}</div>
          <div class="spotlight-item-sub">${escapeHtml(item.sub)}</div>
        </div>
        <span class="spotlight-cat">${escapeHtml(item.cat)}</span>
      </div>
    `).join('');

    dom.spotlightResults.querySelectorAll('.spotlight-item').forEach((el, idx) => {
      el.addEventListener('click', () => {
        closeSpotlight();
        combined[idx].run();
      });
    });
  }

  // ==========================================================================
  // MODAL 1: RECONCILIATION LOGIC (WITH REAL TIME CALCULATIONS)
  // ==========================================================================

  function openReconcileModal(mentorId) {
    const campus = getActiveCampus();
    const mentor = campus.mentors.find(m => m.id === mentorId);
    if (!mentor) return;

    uiState.selectedMentorForModal = mentor;

    document.getElementById('modalMentorName').textContent = `Reconcile: ${mentor.name}`;
    document.getElementById('modalMentorMeta').textContent = `${mentor.id} • ${mentor.dept} • ${mentor.classroom}`;
    document.getElementById('modalCheckInTime').textContent = mentor.checkIn;
    document.getElementById('modalCheckOutTime').textContent = mentor.checkOut;

    const pEval = evaluatePunctuality(mentor.checkIn, mentor.scheduledClassTime || '09:30 AM');
    document.getElementById('modalCheckInSub').textContent = `Class: ${mentor.scheduledClassTime || '09:30 AM'} (${pEval.label})`;
    document.getElementById('modalCheckOutSub').textContent = mentor.checkOut.includes('--') ? 'Missing exit punch' : 'Exit logged';

    const reasonInput = document.getElementById('reconcileReason');
    if (reasonInput) reasonInput.value = mentor.evidence || 'Verified in class lab with student roll call.';

    const actionSelect = document.getElementById('regularizeActionType');
    const manualGroup = document.getElementById('manualTimeGroup');
    const manualIn = document.getElementById('manualAdjustedInTime');
    const manualOut = document.getElementById('manualAdjustedTime');

    if (manualIn) manualIn.value = format12to24(mentor.checkIn) || '09:15';
    if (manualOut) manualOut.value = format12to24(mentor.checkOut) || '17:00';
    if (manualGroup) manualGroup.style.display = 'none';

    if (actionSelect) {
      actionSelect.value = 'class_timetable';
      actionSelect.onchange = function () {
        if (manualGroup) manualGroup.style.display = this.value === 'manual_override' ? 'grid' : 'none';
      };
    }

    if (dom.reconcileModal) dom.reconcileModal.classList.add('open');
  }

  function closeReconcileModal() {
    if (dom.reconcileModal) dom.reconcileModal.classList.remove('open');
    uiState.selectedMentorForModal = null;
  }

  function applyReconciliation() {
    const mentor = uiState.selectedMentorForModal;
    if (!mentor) return;
    const campus = getActiveCampus();
    const profile = getActiveProfile();

    const actionType = document.getElementById('regularizeActionType').value;
    const reason = (document.getElementById('reconcileReason').value || '').trim() || 'Coordinator verified adjustment';
    const manualIn24 = document.getElementById('manualAdjustedInTime').value || '09:15';
    const manualOut24 = document.getElementById('manualAdjustedTime').value || '17:00';

    let resolvedIn = mentor.checkIn;
    let resolvedOut = mentor.checkOut;
    let adjustmentDesc = '';

    if (actionType === 'class_timetable') {
      if (resolvedIn.includes('--')) resolvedIn = '09:15 AM';
      if (resolvedOut.includes('--')) resolvedOut = '05:00 PM';
      adjustmentDesc = `Paired with Timetable (${resolvedIn} – ${resolvedOut})`;
    } else if (actionType === 'manual_override') {
      resolvedIn = format24to12(manualIn24);
      resolvedOut = format24to12(manualOut24);
      adjustmentDesc = `Manual Override (${resolvedIn} – ${resolvedOut})`;
    } else if (actionType === 'mark_half_day') {
      if (resolvedIn.includes('--')) resolvedIn = '09:15 AM';
      resolvedOut = '01:00 PM';
      adjustmentDesc = `Approved Half-Day (${resolvedIn} – 01:00 PM)`;
    } else if (actionType === 'excused_transit') {
      if (resolvedIn.includes('--')) resolvedIn = '09:15 AM';
      if (resolvedOut.includes('--')) resolvedOut = '05:00 PM';
      adjustmentDesc = 'Approved University Leave / Duty';
    }

    mentor.checkIn = resolvedIn;
    mentor.checkOut = resolvedOut;
    mentor.effectiveHours = computeEffectiveHours(resolvedIn, resolvedOut);
    mentor.status = 'reconciled';
    mentor.evidence = reason;
    campus.auditLocked = false;

    campus.auditTrail.unshift({
      id: `AUD-${Date.now()}`,
      actor: `${profile.opsLead} (${profile.shortName} Lead)`,
      mentorId: mentor.id,
      mentorName: mentor.name,
      method: actionType.replace('_', ' ').toUpperCase(),
      adjustment: adjustmentDesc,
      note: reason,
      timestamp: formatCurrentTime()
    });

    closeReconcileModal();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Reconciled ${mentor.name} (${mentor.effectiveHours.toFixed(2)} hrs)`, 'success');
  }

  function autoPairAllCandidates() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const unpaired = campus.mentors.filter(m => m.status === 'missing_out' || m.status === 'missing_in');
    if (unpaired.length === 0) {
      showToast('All check-in/check-out discrepancies are already matched.', 'info');
      return;
    }

    unpaired.forEach(m => {
      if (m.checkIn.includes('--')) m.checkIn = '09:15 AM';
      if (m.checkOut.includes('--')) m.checkOut = '05:00 PM';
      m.effectiveHours = computeEffectiveHours(m.checkIn, m.checkOut);
      m.status = 'reconciled';
      m.evidence = `Auto-paired against ${profile.shortName} classroom timetable.`;

      campus.auditTrail.unshift({
        id: `AUD-${Date.now()}-${m.id}`,
        actor: 'Timetable Pairing Engine',
        mentorId: m.id,
        mentorName: m.name,
        method: 'TIMETABLE PAIRING',
        adjustment: `Matched ${m.checkIn} – ${m.checkOut}`,
        note: `Verified via ${profile.shortName} classroom roster.`,
        timestamp: formatCurrentTime()
      });
    });

    campus.auditLocked = false;
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Auto-paired and reconciled ${unpaired.length} mentor records.`, 'success');
  }

  // ==========================================================================
  // MODAL 2: REAL CSV / TSV SPREADSHEET PARSER & DIFF PREVIEW
  // ==========================================================================

  function openExcelImportModal() {
    const profile = getActiveProfile();
    const sub = document.getElementById('excelModalSubtitle');
    if (sub) sub.textContent = `Upload CSV / TSV attendance export for ${profile.name} (${profile.shortName})`;
    if (dom.excelImportModal) dom.excelImportModal.classList.add('open');
  }

  function closeExcelImportModal() {
    if (dom.excelImportModal) dom.excelImportModal.classList.remove('open');
  }

  function parseCSVLine(line, delimiter) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  }

  function parseSpreadsheetText(text, fileName) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim().length > 0);
    if (lines.length < 2) {
      showToast('Uploaded file must include a header row and at least one mentor record.', 'warning');
      return;
    }

    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const headers = parseCSVLine(lines[0], delimiter).map(h => h.toLowerCase().replace(/[^a-z0-9]/g, ''));

    const findCol = (candidates) => headers.findIndex(h => candidates.some(c => h.includes(c)));
    const idxId = findCol(['mentorid', 'id', 'empid']);
    const idxName = findCol(['mentorname', 'name']);
    const idxDept = findCol(['department', 'dept', 'track']);
    const idxSched = findCol(['scheduled', 'classtime', 'class']);
    const idxIn = findCol(['checkin', 'punchin', 'in']);
    const idxOut = findCol(['checkout', 'punchout', 'out']);
    const idxRoom = findCol(['classroom', 'room', 'lab', 'block']);

    if (idxId === -1 && idxName === -1) {
      showToast('Could not detect Mentor_ID or Name column in uploaded CSV.', 'danger');
      return;
    }

    const parsedRows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i], delimiter);
      const idVal = idxId >= 0 ? cols[idxId] : '';
      const nameVal = idxName >= 0 ? cols[idxName] : '';
      if (!idVal && !nameVal) continue;

      const rawIn = idxIn >= 0 ? cols[idxIn] : '--:--';
      const rawOut = idxOut >= 0 ? cols[idxOut] : '--:--';
      const normIn = parseTimeToMinutes(rawIn) !== null ? format24to12(rawIn) : '--:--';
      const normOut = parseTimeToMinutes(rawOut) !== null ? format24to12(rawOut) : '--:--';

      parsedRows.push({
        id: idVal || `MTR-NEW-${i}`,
        name: nameVal || 'Unnamed Mentor',
        dept: idxDept >= 0 && cols[idxDept] ? cols[idxDept] : 'Engineering',
        scheduled: idxSched >= 0 && cols[idxSched] ? (parseTimeToMinutes(cols[idxSched]) !== null ? format24to12(cols[idxSched]) : cols[idxSched]) : '09:30 AM',
        in: normIn,
        out: normOut,
        room: idxRoom >= 0 && cols[idxRoom] ? cols[idxRoom] : 'Campus Lab'
      });
    }

    if (parsedRows.length === 0) {
      showToast('No valid mentor rows were parsed from file.', 'warning');
      return;
    }

    showParsedImportPreview(parsedRows, fileName);
    showToast(`Parsed ${parsedRows.length} rows from ${fileName}! Review preview and click Import.`, 'success');
  }

  function handleUploadedFile(file) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'xlsx' || ext === 'xls') {
      showToast('Binary .xlsx/.xls detected — please save/export as .csv or click "Load Demo Complete Sheet".', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      parseSpreadsheetText(String(e.target.result || ''), file.name);
    };
    reader.readAsText(file);
  }

  function loadSampleExcelData() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const sampleRows = getSampleImportForCampus(platformState.selectedUniversity, campus.mentors);
    showParsedImportPreview(sampleRows, `${profile.shortName.toLowerCase()}_complete_roster.csv`);
    showToast(`Loaded demo ${profile.shortName} attendance sheet (${sampleRows.length} mentors).`, 'info');
  }

  function showParsedImportPreview(rows, fileName) {
    uiState.parsedImportRows = rows;
    uiState.parsedFileName = fileName;

    const campus = getActiveCampus();
    const previewWrap = document.getElementById('importPreviewWrap');
    const previewBody = document.getElementById('excelPreviewBody');
    const parsedRowCount = document.getElementById('parsedRowCount');
    const parsedFileName = document.getElementById('parsedFileName');
    const parsedDiffBadge = document.getElementById('parsedDiffBadge');
    const btnApply = document.getElementById('btnApplyExcelImport');

    if (previewWrap) previewWrap.style.display = 'block';
    if (parsedRowCount) parsedRowCount.textContent = rows.length;
    if (parsedFileName) parsedFileName.textContent = fileName;
    if (btnApply) btnApply.disabled = false;

    let updatesCount = 0;
    let newCount = 0;

    if (previewBody) {
      previewBody.innerHTML = rows.map(row => {
        const pEval = evaluatePunctuality(row.in, row.scheduled);
        const existing = campus.mentors.find(m => m.id === row.id || m.name.toLowerCase() === row.name.toLowerCase());
        let actionTag = '<span class="pill pill-success">New Mentor</span>';
        if (existing) {
          const changed = existing.checkIn !== row.in || existing.checkOut !== row.out;
          if (changed) {
            updatesCount++;
            actionTag = '<span class="pill pill-info">Updates Punch</span>';
          } else {
            actionTag = '<span class="pill pill-warning">Unchanged</span>';
          }
        } else {
          newCount++;
        }

        return `
          <tr>
            <td class="font-mono"><strong>${escapeHtml(row.id)}</strong></td>
            <td>${escapeHtml(row.name)}</td>
            <td>${escapeHtml(row.scheduled)}</td>
            <td><span class="stamp-tag ${row.in.includes('--') ? 'stamp-missing' : 'stamp-in'}">${escapeHtml(row.in)}</span></td>
            <td><span class="pill ${pEval.badgeClass}">${escapeHtml(pEval.label)}</span></td>
            <td><span class="stamp-tag ${row.out.includes('--') ? 'stamp-missing' : 'stamp-out'}">${escapeHtml(row.out)}</span></td>
            <td>${escapeHtml(row.room)}</td>
            <td>${actionTag}</td>
          </tr>
        `;
      }).join('');
    }

    if (parsedDiffBadge) {
      parsedDiffBadge.textContent = `${updatesCount} updates • ${newCount} new`;
    }
  }

  function applyExcelImport() {
    if (!uiState.parsedImportRows) return;
    const campus = getActiveCampus();
    const profile = getActiveProfile();

    let updated = 0;
    let added = 0;

    uiState.parsedImportRows.forEach(row => {
      const hasIn = !row.in.includes('--');
      const hasOut = !row.out.includes('--');
      const newStatus = (hasIn && hasOut) ? 'verified' : (!hasIn && !hasOut ? 'absent' : (!hasIn ? 'missing_in' : 'missing_out'));
      const newHours = newStatus === 'verified' ? computeEffectiveHours(row.in, row.out) : 0;

      const existing = campus.mentors.find(m => m.id === row.id || m.name.toLowerCase() === row.name.toLowerCase());
      if (existing) {
        existing.checkIn = row.in;
        existing.checkOut = row.out;
        existing.scheduledClassTime = row.scheduled;
        existing.classroom = row.room;
        existing.source = 'CSV Import';
        existing.status = newStatus;
        existing.effectiveHours = newHours;
        existing.evidence = `Imported from ${uiState.parsedFileName} (${profile.shortName})`;
        updated++;
      } else {
        campus.mentors.push({
          id: row.id,
          name: row.name,
          dept: row.dept,
          assignedShift: '09:00 - 17:00',
          scheduledClassTime: row.scheduled,
          classroom: row.room,
          checkIn: row.in,
          checkOut: row.out,
          source: 'CSV Import',
          status: newStatus,
          effectiveHours: newHours,
          avatar: getInitials(row.name),
          phone: '+91 98201 44999',
          evidence: `Added via ${uiState.parsedFileName}`
        });
        added++;
      }
    });

    campus.auditLocked = false;
    campus.auditTrail.unshift({
      id: `AUD-CSV-${Date.now()}`,
      actor: 'Sheet Import Engine',
      mentorId: `${profile.shortName}-BATCH`,
      mentorName: `${updated + added} Mentors`,
      method: 'CSV SHEET INGESTION',
      adjustment: `Updated ${updated}, Added ${added}`,
      note: `Imported ${uiState.parsedFileName} for ${profile.name}.`,
      timestamp: formatCurrentTime()
    });

    closeExcelImportModal();
    populateDepartmentFilters();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Imported ${uiState.parsedFileName}: ${updated} updated, ${added} added!`, 'success');
  }

  function downloadCSVTemplate() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    let csv = 'Mentor_ID,Mentor_Name,Department,Scheduled_Class,Check_In,Check_Out,Classroom\n';
    campus.mentors.forEach(m => {
      csv += `"${m.id}","${m.name}","${m.dept}","${m.scheduledClassTime}","${m.checkIn}","${m.checkOut}","${m.classroom}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cipherschools_${profile.shortName.toLowerCase()}_attendance_template.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded ${profile.shortName} attendance CSV (${campus.mentors.length} rows).`, 'success');
  }

  // ==========================================================================
  // MODAL 3: MANUAL ENTRY & EDIT PUNCH
  // ==========================================================================

  function populateManualFieldsForMentor(mentorId) {
    const campus = getActiveCampus();
    const m = campus.mentors.find(item => item.id === mentorId);
    if (!m) return;
    document.getElementById('manualScheduledTime').value = m.scheduledClassTime || '09:30 AM';
    document.getElementById('manualClassroom').value = m.classroom || 'Campus Lab';
    document.getElementById('manualEntryCheckIn').value = format12to24(m.checkIn) || '';
    document.getElementById('manualEntryCheckOut').value = format12to24(m.checkOut) || '';
    document.getElementById('manualEntryRemarks').value = m.evidence || 'Manually verified from campus register.';
  }

  function openManualEntryModal(preselectedId = null) {
    const campus = getActiveCampus();
    const select = document.getElementById('manualEntryMentorSelect');
    const targetId = preselectedId || (campus.mentors[0] ? campus.mentors[0].id : null);

    if (select) {
      select.innerHTML = campus.mentors.map(m => `
        <option value="${escapeHtml(m.id)}" ${m.id === targetId ? 'selected' : ''}>
          ${escapeHtml(m.name)} (${escapeHtml(m.id)}) • ${escapeHtml(m.dept)}
        </option>
      `).join('');
      select.onchange = (e) => populateManualFieldsForMentor(e.target.value);
    }

    if (targetId) populateManualFieldsForMentor(targetId);
    if (dom.manualEntryModal) dom.manualEntryModal.classList.add('open');
  }

  function closeManualEntryModal() {
    if (dom.manualEntryModal) dom.manualEntryModal.classList.remove('open');
  }

  function saveManualEntry() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const mentorId = document.getElementById('manualEntryMentorSelect').value;
    const mentor = campus.mentors.find(m => m.id === mentorId);
    if (!mentor) return;

    const scheduledRaw = document.getElementById('manualScheduledTime').value || '09:30 AM';
    const scheduled = parseTimeToMinutes(scheduledRaw) !== null ? format24to12(scheduledRaw) : scheduledRaw;
    const classroom = document.getElementById('manualClassroom').value || mentor.classroom;
    const checkIn24 = document.getElementById('manualEntryCheckIn').value;
    const checkOut24 = document.getElementById('manualEntryCheckOut').value;
    const remarks = document.getElementById('manualEntryRemarks').value || 'Manual entry by coordinator';

    const formattedIn = format24to12(checkIn24);
    const formattedOut = format24to12(checkOut24);

    mentor.scheduledClassTime = scheduled;
    mentor.classroom = classroom;
    mentor.checkIn = formattedIn;
    mentor.checkOut = formattedOut;
    mentor.source = 'Manual Entry';

    const hasIn = !formattedIn.includes('--');
    const hasOut = !formattedOut.includes('--');
    mentor.status = (hasIn && hasOut) ? 'verified' : (!hasIn && !hasOut ? 'absent' : (!hasIn ? 'missing_in' : 'missing_out'));
    mentor.effectiveHours = mentor.status === 'verified' ? computeEffectiveHours(formattedIn, formattedOut) : 0;
    mentor.evidence = remarks;
    campus.auditLocked = false;

    campus.auditTrail.unshift({
      id: `AUD-MAN-${Date.now()}`,
      actor: `${profile.opsLead} (${profile.shortName} Lead)`,
      mentorId: mentor.id,
      mentorName: mentor.name,
      method: 'MANUAL ENTRY',
      adjustment: `In: ${formattedIn}, Out: ${formattedOut}`,
      note: remarks,
      timestamp: formatCurrentTime()
    });

    closeManualEntryModal();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Saved punch entry for ${mentor.name} (${mentor.effectiveHours.toFixed(2)}h)`, 'success');
  }

  // ==========================================================================
  // MODAL 4: ADD NEW MENTOR TO COHORT
  // ==========================================================================

  function openAddMentorModal() {
    const profile = getActiveProfile();
    const sub = document.getElementById('addMentorCampusSubtitle');
    if (sub) sub.textContent = `Deploy a new technical mentor to ${profile.name} (${profile.shortName})`;
    if (dom.addMentorModal) dom.addMentorModal.classList.add('open');
  }

  function closeAddMentorModal() {
    if (dom.addMentorModal) dom.addMentorModal.classList.remove('open');
  }

  function confirmAddMentor() {
    const name = (document.getElementById('newMentorName').value || '').trim();
    const dept = (document.getElementById('newMentorDept').value || '').trim() || 'Full Stack Web';
    const room = (document.getElementById('newMentorClassroom').value || '').trim() || 'Campus Tech Lab';
    const phone = (document.getElementById('newMentorPhone').value || '').trim() || '+91 98201 44900';
    const in24 = document.getElementById('newMentorCheckIn').value;
    const out24 = document.getElementById('newMentorCheckOut').value;

    if (!name) {
      showToast('Please enter the mentor full name.', 'warning');
      return;
    }

    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const nextNum = 101 + campus.mentors.length;
    const prefix = profile.shortName === 'LPU' ? 'MTR' : profile.shortName.slice(0, 3).toUpperCase();
    const newId = `${prefix}-${nextNum}`;

    const checkIn = format24to12(in24);
    const checkOut = format24to12(out24);
    const hasIn = !checkIn.includes('--');
    const hasOut = !checkOut.includes('--');
    const status = (hasIn && hasOut) ? 'verified' : (!hasIn && !hasOut ? 'absent' : (!hasIn ? 'missing_in' : 'missing_out'));

    const newMentor = {
      id: newId,
      name,
      dept,
      assignedShift: '09:00 - 17:00',
      scheduledClassTime: '09:30 AM',
      classroom: room,
      checkIn,
      checkOut,
      source: 'Manual Entry',
      status,
      effectiveHours: status === 'verified' ? computeEffectiveHours(checkIn, checkOut) : 0,
      avatar: getInitials(name),
      phone,
      evidence: `Onboarded to ${profile.shortName} cohort.`
    };

    campus.mentors.push(newMentor);
    campus.auditLocked = false;
    campus.auditTrail.unshift({
      id: `AUD-ADD-${Date.now()}`,
      actor: profile.opsLead,
      mentorId: newId,
      mentorName: name,
      method: 'MENTOR ONBOARDED',
      adjustment: `${dept} • ${room}`,
      note: 'Added to active campus cohort.',
      timestamp: formatCurrentTime()
    });

    document.getElementById('newMentorName').value = '';
    closeAddMentorModal();
    populateDepartmentFilters();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Added ${name} (${newId}) to ${profile.shortName} cohort!`, 'success');
  }

  // ==========================================================================
  // BULK ACTIONS & AUTOMATED REMINDERS ENGINE
  // ==========================================================================

  function runBulkReconcile() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const targets = campus.mentors.filter(m => uiState.selectedMentorIds.has(m.id));
    if (targets.length === 0) return;

    targets.forEach(m => {
      if (m.checkIn.includes('--')) m.checkIn = '09:15 AM';
      if (m.checkOut.includes('--')) m.checkOut = '05:00 PM';
      m.effectiveHours = computeEffectiveHours(m.checkIn, m.checkOut);
      m.status = 'reconciled';
      m.evidence = `Bulk reconciled by ${profile.opsLead}.`;
      campus.auditTrail.unshift({
        id: `AUD-BLK-${Date.now()}-${m.id}`,
        actor: profile.opsLead,
        mentorId: m.id,
        mentorName: m.name,
        method: 'BULK RECONCILE',
        adjustment: `Verified ${m.checkIn} – ${m.checkOut}`,
        note: 'Batch coordinator approval.',
        timestamp: formatCurrentTime()
      });
    });

    uiState.selectedMentorIds.clear();
    updateBulkDock();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Bulk reconciled ${targets.length} mentors!`, 'success');
  }

  function runBulkWhatsApp() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const targets = campus.mentors.filter(m => uiState.selectedMentorIds.has(m.id));
    if (targets.length === 0) return;

    targets.forEach(m => {
      campus.dispatchLogs.unshift({
        id: `DSP-BLK-${Date.now()}-${m.id}`,
        time: formatCurrentTime(),
        mentorId: m.id,
        mentorName: m.name,
        triggerType: 'Direct Coordinator Nudge',
        channel: 'WhatsApp',
        status: 'Delivered',
        reply: 'Awaiting mentor confirmation'
      });
      if (!campus.chatThreads[m.id]) campus.chatThreads[m.id] = [];
      campus.chatThreads[m.id].push({
        sender: 'bot',
        text: `Hi ${m.name}, please update your attendance punch for ${m.classroom} at ${profile.shortName}.`,
        time: formatCurrentTime()
      });
    });

    uiState.selectedMentorIds.clear();
    updateBulkDock();
    saveState();
    renderReminders();
    showToast(`Sent WhatsApp nudges to ${targets.length} selected mentors.`, 'info');
  }

  function runBulkApproveLeave() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const targets = campus.mentors.filter(m => uiState.selectedMentorIds.has(m.id));
    if (targets.length === 0) return;

    targets.forEach(m => {
      m.checkIn = '09:15 AM';
      m.checkOut = '05:00 PM';
      m.effectiveHours = 7.75;
      m.status = 'reconciled';
      m.evidence = 'Approved Academic Duty / Leave by Coordinator.';
      campus.auditTrail.unshift({
        id: `AUD-LV-${Date.now()}-${m.id}`,
        actor: profile.opsLead,
        mentorId: m.id,
        mentorName: m.name,
        method: 'APPROVED LEAVE',
        adjustment: 'Credited 7.75 hrs',
        note: 'Excused academic duty approved.',
        timestamp: formatCurrentTime()
      });
    });

    uiState.selectedMentorIds.clear();
    updateBulkDock();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Marked ${targets.length} mentor(s) as Approved Leave / Academic Duty.`, 'success');
  }

  function triggerRuleManually(ruleNum) {
    const campus = getActiveCampus();
    const profile = getActiveProfile();

    if (!campus.rulesActive[ruleNum]) {
      showToast(`Rule #${ruleNum} is currently paused. Enable its toggle to dispatch alerts.`, 'warning');
      return;
    }

    if (ruleNum === 1) {
      const targets = campus.mentors.filter(m => m.checkIn.includes('--'));
      if (targets.length === 0) {
        showToast('Rule 1: All mentors already have check-in punches logged!', 'info');
        return;
      }
      targets.forEach(m => {
        campus.dispatchLogs.unshift({
          id: `DSP-${Date.now()}-${m.id}`,
          time: formatCurrentTime(),
          mentorId: m.id,
          mentorName: m.name,
          triggerType: '09:15 AM Pre-Class Reminder',
          channel: 'WhatsApp + SMS',
          status: 'Delivered',
          reply: 'Triggered via Rule #1'
        });
        if (!campus.chatThreads[m.id]) campus.chatThreads[m.id] = [];
        campus.chatThreads[m.id].push({
          sender: 'bot',
          text: `Good morning ${m.name}! Your class at ${profile.shortName} starts at ${m.scheduledClassTime} in ${m.classroom}. Please sign in before 09:30 AM.`,
          time: formatCurrentTime()
        });
      });
      saveState();
      renderReminders();
      showToast(`Rule #1: Dispatched pre-class alerts to ${targets.length} mentors.`, 'warning');
    } else if (ruleNum === 2) {
      const targets = campus.mentors.filter(m => !m.checkIn.includes('--') && m.checkOut.includes('--'));
      if (targets.length === 0) {
        showToast('Rule 2: No checked-in mentors are missing evening sign-outs.', 'info');
        return;
      }
      targets.forEach(m => {
        campus.dispatchLogs.unshift({
          id: `DSP-${Date.now()}-${m.id}`,
          time: formatCurrentTime(),
          mentorId: m.id,
          mentorName: m.name,
          triggerType: 'Shift-End Sign-Out Alert',
          channel: 'WhatsApp + App Push',
          status: 'Delivered',
          reply: 'Awaiting exit punch'
        });
        if (!campus.chatThreads[m.id]) campus.chatThreads[m.id] = [];
        campus.chatThreads[m.id].push({
          sender: 'bot',
          text: `Hi ${m.name}! Your ${profile.shortName} shift finishes at 05:00 PM. Please record your exit punch before leaving campus.`,
          time: formatCurrentTime()
        });
      });
      saveState();
      renderReminders();
      showToast(`Rule #2: Dispatched shift-end safeguards to ${targets.length} mentors.`, 'info');
    } else if (ruleNum === 3) {
      const m = computeCohortMetrics();
      campus.dispatchLogs.unshift({
        id: `DSP-${Date.now()}-DIGEST`,
        time: formatCurrentTime(),
        mentorId: `${profile.shortName}-LEAD`,
        mentorName: `${profile.opsLead} (Ops Lead)`,
        triggerType: 'Class Punctuality Digest',
        channel: 'Slack + WhatsApp',
        status: 'Delivered',
        reply: `${m.onTimeCount} on-time, ${m.lateCount} late, ${m.openExceptions} exceptions`
      });
      saveState();
      renderReminders();
      showToast(`Rule #3: Sent 09:40 AM punctuality digest to ${profile.opsLead}.`, 'success');
    }
  }

  function sendSimulatedReply() {
    const input = dom.phoneQuickReplyInput;
    if (!input || !input.value.trim() || !uiState.selectedSimMentorId) return;

    const campus = getActiveCampus();
    const mentorId = uiState.selectedSimMentorId;
    const mentor = campus.mentors.find(m => m.id === mentorId);
    const text = input.value.trim();

    if (!campus.chatThreads[mentorId]) campus.chatThreads[mentorId] = [];
    campus.chatThreads[mentorId].push({ sender: 'mentor', text, time: formatCurrentTime() });

    const log = campus.dispatchLogs.find(l => l.mentorId === mentorId);
    if (log) {
      log.reply = text;
      log.status = 'Replied';
    } else if (mentor) {
      campus.dispatchLogs.unshift({
        id: `DSP-REP-${Date.now()}`,
        time: formatCurrentTime(),
        mentorId: mentor.id,
        mentorName: mentor.name,
        triggerType: 'Mentor Reply',
        channel: 'WhatsApp',
        status: 'Replied',
        reply: text
      });
    }

    // Smart bot auto-acknowledgement
    campus.chatThreads[mentorId].push({
      sender: 'bot',
      text: `Received, ${mentor ? mentor.name.split(' ')[0] : 'Mentor'}. Click "Sync Punch" above to apply this confirmation directly to today's roster.`,
      time: formatCurrentTime()
    });

    input.value = '';
    saveState();
    renderReminders();
    showToast(`Reply logged from ${mentorId}. Click "Sync Punch" to update roster.`, 'success');
  }

  function applyPunchFromChat() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const mentor = campus.mentors.find(m => m.id === uiState.selectedSimMentorId);
    if (!mentor) return;

    const thread = campus.chatThreads[mentor.id] || [];
    const lastMentorMsg = [...thread].reverse().find(msg => msg.sender === 'mentor');
    const txt = lastMentorMsg ? lastMentorMsg.text : 'Confirmed via WhatsApp';

    // Extract any explicit time in reply e.g., "09:15 AM" or "05:05 PM"
    const timeMatch = txt.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
    if (mentor.status === 'missing_in' || mentor.status === 'absent') {
      mentor.checkIn = timeMatch && parseTimeToMinutes(timeMatch[1]) !== null ? format24to12(timeMatch[1]) : '09:15 AM';
      if (mentor.checkOut.includes('--')) mentor.checkOut = '05:00 PM';
    } else if (mentor.status === 'missing_out') {
      mentor.checkOut = timeMatch && parseTimeToMinutes(timeMatch[1]) !== null ? format24to12(timeMatch[1]) : '05:00 PM';
    }

    mentor.effectiveHours = computeEffectiveHours(mentor.checkIn, mentor.checkOut);
    mentor.status = 'reconciled';
    mentor.evidence = `Synced from WhatsApp confirmation: "${txt}"`;

    campus.auditTrail.unshift({
      id: `AUD-WA-${Date.now()}`,
      actor: 'WhatsApp Sync Bot',
      mentorId: mentor.id,
      mentorName: mentor.name,
      method: 'WHATSAPP REPLY SYNC',
      adjustment: `${mentor.checkIn} – ${mentor.checkOut}`,
      note: txt,
      timestamp: formatCurrentTime()
    });

    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Synced ${mentor.name} directly from WhatsApp reply!`, 'success');
  }

  // ==========================================================================
  // EXPORTS & OFFICIAL AUDIT REPORT MODAL
  // ==========================================================================

  function openAuditReportModal() {
    if (!dom.auditReportModal) return;
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const m = computeCohortMetrics();

    document.getElementById('reportOrgHeading').textContent = `CIPHERSCHOOLS • ${profile.name.toUpperCase()} (${profile.shortName})`;
    document.getElementById('reportSubHeading').textContent = `MENTOR ATTENDANCE & CLASS PUNCTUALITY AUDIT RECORD • ${profile.location.toUpperCase()}`;
    document.getElementById('reportDate').textContent = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    document.getElementById('reportCohortSize').textContent = `${m.total} Deployed Mentors`;
    document.getElementById('reportOpsLeadName').textContent = `${profile.opsLead} (Operations Lead)`;
    document.getElementById('reportLeadSignName').textContent = profile.opsLead;
    document.getElementById('reportDeanSignName').textContent = profile.leadContact.split('(')[0].trim();
    const titleRole = profile.leadContact.includes('(') ? profile.leadContact.split('(')[1].replace(')', '') : 'Dean of Academics';
    document.getElementById('reportDeanSignTitle').textContent = `${titleRole} • ${profile.name}`;

    document.getElementById('reportPunctualityRate').textContent = `${m.punctualityRate.toFixed(1)}%`;
    document.getElementById('reportExceptionTotal').textContent = `${m.openExceptions} Cases`;
    document.getElementById('reportTotalHours').textContent = `${m.verifiedHours.toFixed(1)} hrs`;
    document.getElementById('reportBillingINR').textContent = formatINR(m.protectedINR);

    const stampBox = document.getElementById('reportStampBox');
    const stampText = document.getElementById('reportStampText');
    if (stampBox && stampText) {
      stampBox.classList.toggle('locked', !!campus.auditLocked);
      stampText.textContent = campus.auditLocked ? `AUDIT LOCKED • ${campus.auditLockedAt}` : 'PENDING SIGN-OFF';
    }

    if (dom.reportTableBody) {
      dom.reportTableBody.innerHTML = campus.mentors.map(mentor => {
        const pEval = evaluatePunctuality(mentor.checkIn, mentor.scheduledClassTime || '09:30 AM');
        return `
          <tr>
            <td class="font-mono"><strong>${escapeHtml(mentor.id)}</strong></td>
            <td>${escapeHtml(mentor.name)}</td>
            <td>${escapeHtml(mentor.dept)}</td>
            <td>${escapeHtml(mentor.scheduledClassTime || '09:30 AM')}</td>
            <td>${escapeHtml(mentor.checkIn)}</td>
            <td>${escapeHtml(pEval.label)}</td>
            <td>${escapeHtml(mentor.checkOut)}</td>
            <td class="font-mono">${mentor.effectiveHours > 0 ? mentor.effectiveHours.toFixed(2) + 'h' : '0.00h'}</td>
            <td><strong>${escapeHtml(mentor.status.toUpperCase())}</strong></td>
          </tr>
        `;
      }).join('');
    }

    dom.auditReportModal.classList.add('open');
  }

  function closeAuditReportModal() {
    if (dom.auditReportModal) dom.auditReportModal.classList.remove('open');
  }

  function lockOfficialAudit() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    const m = computeCohortMetrics();
    campus.auditLocked = true;
    campus.auditLockedAt = formatCurrentTime();

    campus.auditTrail.unshift({
      id: `AUD-LOCK-${Date.now()}`,
      actor: profile.opsLead,
      mentorId: `${profile.shortName}-AUDIT`,
      mentorName: `${m.total} Mentors Signed-Off`,
      method: 'AUDIT LOCKED',
      adjustment: `${m.verifiedHours.toFixed(1)} hrs (${formatINR(m.protectedINR)})`,
      note: `Official university audit approved for ${profile.name}.`,
      timestamp: campus.auditLockedAt
    });

    closeAuditReportModal();
    saveState();
    recalculateMetrics();
    renderAllViews();
    showToast(`Official ${profile.shortName} Audit Report signed off and locked!`, 'success');
  }

  function exportCSV() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    let csv = 'Campus,Mentor_ID,Mentor_Name,Department,Scheduled_Class,Check_In,Punctuality,Check_Out,Net_Hours,Status,Source\n';
    campus.mentors.forEach(m => {
      const pEval = evaluatePunctuality(m.checkIn, m.scheduledClassTime || '09:30 AM');
      csv += `"${profile.shortName}","${m.id}","${m.name}","${m.dept}","${m.scheduledClassTime}","${m.checkIn}","${pEval.label}","${m.checkOut}",${m.effectiveHours},"${m.status}","${m.source || 'Manual'}"\n`;
    });
    downloadFile(csv, `cipherschools_${profile.shortName.toLowerCase()}_attendance_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
    showToast(`Exported ${profile.shortName} attendance ledger to CSV.`, 'success');
  }

  function exportSLAReportCSV() {
    const profile = getActiveProfile();
    const m = computeCohortMetrics();
    const rows = [
      ['Metric', 'Value'],
      ['Campus', `${profile.name} (${profile.shortName})`],
      ['Operational Lead', profile.opsLead],
      ['Cohort Size', m.total],
      ['Verified Complete', `${m.verified}/${m.total} (${m.verifiedPct.toFixed(1)}%)`],
      ['Pre-Class Punctuality Rate (<09:30 AM)', `${m.punctualityRate.toFixed(1)}%`],
      ['Exit Sign-Out Integrity', `${m.exitIntegrityPct.toFixed(1)}%`],
      ['Open Exceptions', m.openExceptions],
      ['Verified Teaching Hours', m.verifiedHours.toFixed(2)],
      ['Hourly Rate (INR)', m.rate],
      ['Protected Stipend Billing (INR)', Math.round(m.protectedINR)],
      ['At-Risk Unreconciled Exposure (INR)', Math.round(m.atRiskINR)]
    ];
    const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    downloadFile(csv, `cipherschools_${profile.shortName.toLowerCase()}_sla_summary.csv`, 'text/csv');
    showToast(`Exported ${profile.shortName} SLA & Financial Summary CSV.`, 'success');
  }

  function exportAuditTrailCSV() {
    const campus = getActiveCampus();
    const profile = getActiveProfile();
    if (campus.auditTrail.length === 0) {
      showToast('No audit trail actions to export yet.', 'info');
      return;
    }
    let csv = 'Audit_ID,Timestamp,Actor,Mentor_ID,Mentor_Name,Method,Adjustment,Note\n';
    campus.auditTrail.forEach(a => {
      csv += `"${a.id}","${a.timestamp}","${a.actor}","${a.mentorId}","${a.mentorName}","${a.method}","${a.adjustment}","${(a.note || '').replace(/"/g, '""')}"\n`;
    });
    downloadFile(csv, `cipherschools_${profile.shortName.toLowerCase()}_audit_trail.csv`, 'text/csv');
    showToast('Exported immutable coordinator audit log to CSV.', 'success');
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: `${mimeType};charset=utf-8;` });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function resetCampusDemo() {
    const uniKey = platformState.selectedUniversity;
    platformState.campuses[uniKey] = createInitialCampusState(uniKey);
    uiState.selectedMentorIds.clear();
    updateBulkDock();
    saveState();
    updateUniversityCampus(uniKey, true);
    showToast(`Reset ${getActiveProfile().shortName} campus data to baseline.`, 'info');
  }

  // ==========================================================================
  // EVENT INITIALIZATION
  // ==========================================================================

  function switchToTab(tabId) {
    dom.tabs.forEach(t => t.classList.remove('active'));
    dom.panels.forEach(p => p.classList.remove('active'));

    const btn = document.querySelector(`[data-tab="${tabId}"]`);
    const panel = document.getElementById(tabId);
    if (btn) btn.classList.add('active');
    if (panel) panel.classList.add('active');
    uiState.activeTab = tabId;

    if (tabId === 'tab-dashboard') renderDashboardTable();
    if (tabId === 'tab-reconciliation') renderReconciliation();
    if (tabId === 'tab-reminders') renderReminders();
    if (tabId === 'tab-exceptions') renderExceptions();
    if (tabId === 'tab-analysis') renderAnalysis();
  }

  function initEvents() {
    // Tabs
    dom.tabs.forEach(tab => {
      tab.addEventListener('click', () => switchToTab(tab.getAttribute('data-tab')));
    });

    // Campus Switcher
    if (dom.universitySelect) {
      dom.universitySelect.addEventListener('change', (e) => updateUniversityCampus(e.target.value));
    }

    // Theme Toggle
    if (dom.btnThemeToggle) {
      dom.btnThemeToggle.addEventListener('click', () => {
        applyTheme(platformState.theme === 'dark' ? 'light' : 'dark');
      });
    }

    // Hero & Top CTA Buttons
    document.getElementById('btnHeroGoReconcile')?.addEventListener('click', () => switchToTab('tab-reconciliation'));
    document.getElementById('btnHeroOpenAudit')?.addEventListener('click', openAuditReportModal);
    document.getElementById('btnOpenExcelModal')?.addEventListener('click', openExcelImportModal);
    document.getElementById('btnOpenManualEntryModal')?.addEventListener('click', () => openManualEntryModal());
    document.getElementById('btnOpenAddMentorModal')?.addEventListener('click', openAddMentorModal);
    if (dom.btnResetDemoFooter) dom.btnResetDemoFooter.addEventListener('click', resetCampusDemo);

    // Popover Notification Center
    const btnNotif = document.getElementById('btnNotificationCenter');
    if (btnNotif && dom.notificationPopover) {
      btnNotif.addEventListener('click', (e) => {
        e.stopPropagation();
        dom.notificationPopover.classList.toggle('open');
      });
      document.addEventListener('click', (e) => {
        if (!dom.notificationPopover.contains(e.target) && e.target !== btnNotif) {
          dom.notificationPopover.classList.remove('open');
        }
      });
    }
    document.getElementById('btnPopoverAutoReconcile')?.addEventListener('click', () => {
      dom.notificationPopover?.classList.remove('open');
      autoPairAllCandidates();
    });

    // Spotlight ⌘K
    document.getElementById('btnOpenSpotlight')?.addEventListener('click', openSpotlight);
    if (dom.spotlightSearchInput) {
      dom.spotlightSearchInput.addEventListener('input', (e) => renderSpotlightResults(e.target.value));
    }
    if (dom.spotlightModal) {
      dom.spotlightModal.addEventListener('click', (e) => {
        if (e.target === dom.spotlightModal) closeSpotlight();
      });
    }
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSpotlight();
      } else if (e.key === 'Escape') {
        closeSpotlight();
        closeMentorDrawer();
        closeReconcileModal();
        closeExcelImportModal();
        closeManualEntryModal();
        closeAddMentorModal();
        closeAuditReportModal();
      }
    });

    // Dashboard Search, Filters & Select All
    dom.dashboardSearchInput?.addEventListener('input', renderDashboardTable);
    dom.dashboardDeptFilter?.addEventListener('change', renderDashboardTable);
    dom.dashboardStatusFilter?.addEventListener('change', renderDashboardTable);
    if (dom.selectAllDashboardMentors) {
      dom.selectAllDashboardMentors.addEventListener('change', (e) => {
        const checkboxes = document.querySelectorAll('.row-select-cb');
        checkboxes.forEach(cb => {
          const id = cb.getAttribute('data-mentor-id');
          if (e.target.checked) uiState.selectedMentorIds.add(id);
          else uiState.selectedMentorIds.delete(id);
        });
        updateBulkDock();
        renderDashboardTable();
      });
    }

    // Bulk Dock Actions
    document.getElementById('btnBulkReconcile')?.addEventListener('click', runBulkReconcile);
    document.getElementById('btnBulkWhatsApp')?.addEventListener('click', runBulkWhatsApp);
    document.getElementById('btnBulkApproveLeave')?.addEventListener('click', runBulkApproveLeave);
    document.getElementById('btnBulkClear')?.addEventListener('click', () => {
      uiState.selectedMentorIds.clear();
      updateBulkDock();
      renderDashboardTable();
    });

    // Inspector Drawer
    document.getElementById('drawerCloseBtn')?.addEventListener('click', closeMentorDrawer);
    dom.mentorDrawerBackdrop?.addEventListener('click', (e) => {
      if (e.target === dom.mentorDrawerBackdrop) closeMentorDrawer();
    });
    document.getElementById('btnDrawerEditPunch')?.addEventListener('click', () => {
      const id = uiState.selectedDrawerMentorId;
      closeMentorDrawer();
      if (id) openManualEntryModal(id);
    });
    document.getElementById('btnDrawerReconcile')?.addEventListener('click', () => {
      const id = uiState.selectedDrawerMentorId;
      closeMentorDrawer();
      if (id) openReconcileModal(id);
    });
    document.getElementById('btnDrawerSendNudge')?.addEventListener('click', () => {
      const id = uiState.selectedDrawerMentorId;
      if (!id) return;
      uiState.selectedMentorIds.clear();
      uiState.selectedMentorIds.add(id);
      runBulkWhatsApp();
      closeMentorDrawer();
      switchToTab('tab-reminders');
    });

    // Modals Close & Confirm
    document.getElementById('modalCloseBtn')?.addEventListener('click', closeReconcileModal);
    document.getElementById('modalCancelBtn')?.addEventListener('click', closeReconcileModal);
    document.getElementById('modalConfirmBtn')?.addEventListener('click', applyReconciliation);

    document.getElementById('excelModalCloseBtn')?.addEventListener('click', closeExcelImportModal);
    document.getElementById('excelModalCancelBtn')?.addEventListener('click', closeExcelImportModal);
    document.getElementById('btnLoadSampleExcel')?.addEventListener('click', loadSampleExcelData);
    document.getElementById('btnDownloadTemplate')?.addEventListener('click', downloadCSVTemplate);
    document.getElementById('btnApplyExcelImport')?.addEventListener('click', applyExcelImport);

    document.getElementById('manualModalCloseBtn')?.addEventListener('click', closeManualEntryModal);
    document.getElementById('manualModalCancelBtn')?.addEventListener('click', closeManualEntryModal);
    document.getElementById('btnSaveManualEntry')?.addEventListener('click', saveManualEntry);

    document.getElementById('addMentorCloseBtn')?.addEventListener('click', closeAddMentorModal);
    document.getElementById('addMentorCancelBtn')?.addEventListener('click', closeAddMentorModal);
    document.getElementById('btnConfirmAddMentor')?.addEventListener('click', confirmAddMentor);

    document.getElementById('auditModalCloseBtn')?.addEventListener('click', closeAuditReportModal);
    document.getElementById('auditModalCancelBtn')?.addEventListener('click', closeAuditReportModal);
    document.getElementById('btnConfirmAuditSignoff')?.addEventListener('click', lockOfficialAudit);

    // Reconciliation Actions
    document.getElementById('btnAutoPairCandidates')?.addEventListener('click', autoPairAllCandidates);
    document.getElementById('btnBatchReconcile')?.addEventListener('click', autoPairAllCandidates);
    document.getElementById('btnExportAuditTrail')?.addEventListener('click', exportAuditTrailCSV);

    const btnNeeds = document.getElementById('btnFilterReconcileNeedsAction');
    const btnAll = document.getElementById('btnFilterReconcileAll');
    btnNeeds?.addEventListener('click', () => {
      uiState.reconcileFilterNeedsActionOnly = true;
      btnNeeds.classList.add('active-filter-btn');
      btnAll?.classList.remove('active-filter-btn');
      renderReconciliation();
    });
    btnAll?.addEventListener('click', () => {
      uiState.reconcileFilterNeedsActionOnly = false;
      btnAll.classList.add('active-filter-btn');
      btnNeeds?.classList.remove('active-filter-btn');
      renderReconciliation();
    });

    // Reminders Rules & Toggles
    [1, 2, 3].forEach(num => {
      const toggle = document.getElementById(`ruleToggle${num}`);
      if (toggle) {
        toggle.addEventListener('change', () => {
          getActiveCampus().rulesActive[num] = toggle.checked;
          saveState();
          syncRuleToggleUI();
          recalculateMetrics();
          showToast(`Rule #${num} ${toggle.checked ? 'enabled' : 'paused'}.`, 'info');
        });
      }
    });

    document.getElementById('btnTestTriggerMorning')?.addEventListener('click', () => triggerRuleManually(1));
    document.getElementById('btnTestTriggerEvening')?.addEventListener('click', () => triggerRuleManually(2));

    // Simulator
    dom.simTargetMentor?.addEventListener('change', (e) => {
      uiState.selectedSimMentorId = e.target.value;
      renderSimulatorChat();
    });
    dom.btnSendSimulatedReply?.addEventListener('click', sendSimulatedReply);
    dom.phoneQuickReplyInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') sendSimulatedReply();
    });
    document.querySelectorAll('.quick-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (dom.phoneQuickReplyInput) {
          dom.phoneQuickReplyInput.value = chip.getAttribute('data-reply') || '';
          sendSimulatedReply();
        }
      });
    });
    document.getElementById('btnApplyFromChat')?.addEventListener('click', applyPunchFromChat);

    // Exceptions
    const summaryPills = document.querySelectorAll('.summary-pill');
    summaryPills.forEach(pill => {
      pill.addEventListener('click', () => {
        summaryPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        uiState.activeExceptionFilter = pill.getAttribute('data-filter');
        renderExceptions();
      });
    });
    document.getElementById('exceptionDeptFilter')?.addEventListener('change', renderExceptions);
    document.getElementById('exceptionResolutionFilter')?.addEventListener('change', renderExceptions);
    document.getElementById('btnExportCSV')?.addEventListener('click', exportCSV);
    document.getElementById('btnGeneratePDFReport')?.addEventListener('click', openAuditReportModal);

    // Analysis & Billing Rate
    document.getElementById('btnExportDashboardSummary')?.addEventListener('click', exportSLAReportCSV);
    const hourlyRateInput = document.getElementById('hourlyRateInput');
    if (hourlyRateInput) {
      hourlyRateInput.addEventListener('input', () => {
        const val = Math.max(100, Number(hourlyRateInput.value) || 850);
        getActiveCampus().hourlyRateINR = val;
        saveState();
        recalculateMetrics();
      });
    }

    // Real CSV Drag & Drop / File Upload
    const dropzone = document.getElementById('excelDropzone');
    const fileInput = document.getElementById('excelFileInput');
    if (dropzone && fileInput) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        const file = e.dataTransfer?.files?.[0];
        if (file) handleUploadedFile(file);
      });
      fileInput.addEventListener('change', (e) => {
        const file = e.target?.files?.[0];
        if (file) handleUploadedFile(file);
        fileInput.value = '';
      });
    }
  }

  // ==========================================================================
  // BOOTSTRAP
  // ==========================================================================

  function init() {
    let initialTheme = platformState.theme || 'light';
    let urlParams = null;
    try {
      urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('theme') === 'dark' || urlParams.get('theme') === 'light') {
        initialTheme = urlParams.get('theme');
      }
    } catch (e) { }

    applyTheme(initialTheme, false);
    initEvents();
    updateISTClock();
    setInterval(updateISTClock, 30000);

    updateUniversityCampus(platformState.selectedUniversity || 'lpu', true);

    try {
      if (urlParams) {
        const initialTab = urlParams.get('tab') || window.location.hash.replace('#', '');
        if (initialTab) switchToTab(initialTab);
        if (urlParams.get('modal') === 'excel') openExcelImportModal();
        if (urlParams.get('modal') === 'audit') openAuditReportModal();
        if (urlParams.get('modal') === 'reconcile') openReconcileModal(getActiveCampus().mentors[1]?.id || 'MTR-102');
        if (urlParams.get('modal') === 'spotlight') openSpotlight();
      }
    } catch (e) {
      // Ignore query parsing issues in sandboxed environments
    }
  }

  window.app = {
    openReconcileModal,
    openManualEntryForMentor: (mentorId) => openManualEntryModal(mentorId),
    openMentorDrawer,
    triggerRuleManually,
    switchCampus: (uniKey) => updateUniversityCampus(uniKey)
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
