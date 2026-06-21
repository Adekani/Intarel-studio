/**
 * Interel Premium Solar Technologies — Interactive Engine
 * Pure vanilla ES-Module JS for real-time calculation, animations, and transitions.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // 1. Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. Sticky Header Management with backdrop transition effects
  const siteHeader = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      siteHeader.classList.add('bg-slate-950/95', 'shadow-2xl', 'py-1', 'border-b', 'border-white/10');
      siteHeader.classList.remove('bg-slate-950/80', 'border-white/[0.08]');
    } else {
      siteHeader.classList.remove('bg-slate-950/95', 'shadow-2xl', 'py-1', 'border-b', 'border-white/10');
      siteHeader.classList.add('bg-slate-950/80', 'border-white/[0.08]');
    }
  });

  // 3. Mobile Hamburger Menu Toggle Panel
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuBtnOpen = document.getElementById('menu-icon-open');
  const menuBtnClose = document.getElementById('menu-icon-close');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      
      mobileMenu.classList.toggle('hidden');
      menuBtnOpen.classList.toggle('hidden');
      menuBtnClose.classList.toggle('hidden');
    });

    // Close mobile menu on clicking any navigation link
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        menuBtnOpen.classList.remove('hidden');
        menuBtnClose.classList.add('hidden');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Real-time Solar Savings & Capacity Estimator
  const billInput = document.getElementById('monthly-bill');
  const billDisplay = document.getElementById('bill-display');
  
  // Active state cache variables
  let currentExposureMult = 1.0; // Moderate exposure standard
  let currentRoofMult = 1.0;     // Composite asphalt standard

  // Estimator Outputs UI hooks
  const outputYrSavings = document.getElementById('calc-yr-savings');
  const outputTotSavings = document.getElementById('calc-tot-savings');
  const outputSysSize = document.getElementById('calc-sys-size');
  const outputPanelCount = document.getElementById('calc-panel-count');
  const outputPayback = document.getElementById('calc-payback');

  const metricTrees = document.getElementById('calc-trees');
  const metricCarbon = document.getElementById('calc-carbon');
  const metricMiles = document.getElementById('calc-miles');

  // Multiplier datasets
  const exposureConfigs = {
    shaded: 0.65,
    moderate: 1.0,
    sunny: 1.35
  };

  const roofConfigs = {
    composite: 1.0,
    tile: 1.05,
    metal: 1.15,
    flat: 0.90
  };

  // Perform Calculation Formula
  function updateEstimates() {
    const billValue = parseFloat(billInput.value);
    billDisplay.textContent = `$${billValue}`;

    // Standard high-fidelity calculation estimations
    // 1. Target solar offset ratio (average standard = 84%)
    const offsetRatio = 0.84;
    const baseSavings = billValue * offsetRatio;

    // Apply real sunlight exposure and roofing angle structure multipliers
    const adjustedSavingsMonth = baseSavings * currentExposureMult * currentRoofMult;
    
    // Safety boundaries (bound the max monthly savings up to 96% of bill and min to 40%)
    const finalSavingsMonth = Math.max(billValue * 0.40, Math.min(billValue * 0.96, adjustedSavingsMonth));

    const finalYrSavings = finalSavingsMonth * 12;
    // Cumulative 25-Year savings with 5% compounding inflation hedges
    const final25YrSavings = finalYrSavings * 25 * 1.08;

    // Estimate System capacity (Size in kW)
    // Formula: monthly power used / (solar daylight hours * exposure * index)
    const avgKwhCost = 0.22; // Austin / National Average residential cost
    const monthlyKwhUsed = billValue / avgKwhCost;
    const peakSunHours = 4.2; // average premium annual solar hours daily yield
    const systemKW = (monthlyKwhUsed / (30 * peakSunHours)) / currentExposureMult;
    
    // Bounds check on system size
    const finalSystemKW = Math.max(3.6, Math.min(28.0, systemKW));

    // Calculate panels count needed (Assuming high-efficiency 400W Interel black cells)
    const panelSpecWatts = 400;
    const rawPanels = (finalSystemKW * 1000) / panelSpecWatts;
    const finalPanels = Math.max(8, Math.ceil(rawPanels));

    // Payback rate calculation
    // Average cost is $2,850 per kW. Net system total is with the 30% Federal ITC discount.
    const averageInitialCost = finalSystemKW * 2850;
    const systemCostAfterITC = averageInitialCost * 0.70;
    const yearsToPayback = systemCostAfterITC / finalYrSavings;
    const finalPaybackPeriod = Math.max(4.2, Math.min(8.5, yearsToPayback));

    // Carbon offset multipliers
    const annualCarbonOffsetTons = finalSystemKW * 1.35;
    const equivalentTreesPlanted = annualCarbonOffsetTons * 18.5;
    const equivalentEvMiles = finalSystemKW * 1280;

    // Format outputs elegantly in the DOM
    outputYrSavings.textContent = `$${Math.round(finalYrSavings).toLocaleString()}`;
    outputTotSavings.textContent = `$${Math.round(final25YrSavings).toLocaleString()}`;
    outputSysSize.textContent = `${finalSystemKW.toFixed(1)} kW`;
    outputPanelCount.textContent = `${finalPanels} Panels`;
    outputPayback.textContent = `${finalPaybackPeriod.toFixed(1)} Years`;

    metricTrees.textContent = `${Math.round(equivalentTreesPlanted)} Trees`;
    metricCarbon.textContent = `${annualCarbonOffsetTons.toFixed(1)} Tons`;
    metricMiles.textContent = `${Math.round(equivalentEvMiles).toLocaleString()} mi`;

    // Synergize with form inputs context
    const billDropdown = document.getElementById('contact-bill');
    if (billDropdown) {
      if (billValue < 200) billDropdown.value = '100-200';
      else if (billValue < 400) billDropdown.value = '200-400';
      else if (billValue < 600) billDropdown.value = '400-600';
      else if (billValue < 800) billDropdown.value = '600-800';
      else billDropdown.value = '800+';
    }
  }

  // Sunlight radio selections
  const exposureButtons = document.querySelectorAll('.exposure-btn');
  exposureButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Reset layout styles of non-active cards
      exposureButtons.forEach(item => {
        item.classList.remove('border-2', 'border-amber-500/80', 'bg-amber-500/10');
        item.classList.add('border', 'border-white/10', 'bg-slate-900/60');
        item.setAttribute('aria-checked', 'false');
      });

      // Highlight active choice
      btn.classList.remove('border', 'border-white/10', 'bg-slate-900/60');
      btn.classList.add('border-2', 'border-amber-500/80', 'bg-amber-500/10');
      btn.setAttribute('aria-checked', 'true');

      const exposureType = btn.getAttribute('data-exposure');
      currentExposureMult = exposureConfigs[exposureType] || 1.0;
      updateEstimates();
    });
  });

  // Roof material selections
  const roofButtons = document.querySelectorAll('.roof-btn');
  roofButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      roofButtons.forEach(item => {
        item.classList.remove('border-2', 'border-amber-500/80', 'bg-amber-500/10');
        item.classList.add('border', 'border-white/10', 'bg-slate-900/60');
        
        const dotIndicator = item.querySelector('span:last-child');
        if (dotIndicator) {
          dotIndicator.classList.remove('bg-amber-400');
          dotIndicator.classList.add('bg-slate-700');
        }
        item.setAttribute('aria-checked', 'false');
      });

      btn.classList.remove('border', 'border-white/10', 'bg-slate-900/60');
      btn.classList.add('border-2', 'border-amber-500/80', 'bg-amber-500/10');
      btn.setAttribute('aria-checked', 'true');

      const dotIndicator = btn.querySelector('span:last-child');
      if (dotIndicator) {
        dotIndicator.classList.remove('bg-slate-700');
        dotIndicator.classList.add('bg-amber-400');
      }

      const roofType = btn.getAttribute('data-roof');
      currentRoofMult = roofConfigs[roofType] || 1.0;
      updateEstimates();
    });
  });

  // Attaches event changes on range
  if (billInput) {
    billInput.addEventListener('input', updateEstimates);
    updateEstimates(); // prime values on load
  }

  // 5. Day/Night Simulated Active Energy Matrix Cycle
  const cycleButtons = document.querySelectorAll('.cycle-tab-btn');
  
  const cycleGlow = document.getElementById('cycle-glow');
  const cycleStatusLight = document.getElementById('cycle-status-light');
  const cycleStatusTitle = document.getElementById('cycle-status-title');
  const cycleStatusTime = document.getElementById('cycle-status-time');
  const cycleSkyElement = document.getElementById('cycle-sky-element');
  const cycleHouseIcon = document.getElementById('cycle-house-icon');
  const cycleHouseStatus = document.getElementById('cycle-house-status');
  const cycleBatteryLiquid = document.getElementById('cycle-battery-liquid');
  const cycleBatteryVal = document.getElementById('cycle-battery-val');
  const cycleGridIcon = document.getElementById('cycle-grid-icon');
  const cycleGridVal = document.getElementById('cycle-grid-val');
  const cycleYieldIcon = document.getElementById('cycle-yield-icon');
  const cycleYieldVal = document.getElementById('cycle-yield-val');
  const cycleExplanation = document.getElementById('cycle-explanation');

  const cycleData = {
    morning: {
      time: '08:00 AM',
      title: 'Sunrise Activation',
      pulseColor: 'bg-amber-500',
      skyPosition: 'translate-y-4',
      skyBg: 'bg-amber-400',
      skyIcon: 'sun',
      yieldVal: '2.8 kW',
      drawVal: 'Active Draw',
      drawIconColor: 'text-amber-400',
      batteryLiquid: 'h-[32%]',
      batteryTxt: '32%',
      gridKwh: '0.0 kW',
      gridIconColor: 'text-slate-500',
      glowStyle: 'inset-0 bg-[radial-gradient(circle_at_top,_#F59E0B,_transparent_35%)] opacity-25',
      explanation: 'Dusk has ended; generation has initialized. Modern home draws 100% of morning workload from roof energy, matching standard early usage patterns cleanly without public grid load.'
    },
    afternoon: {
      time: '01:30 PM',
      title: 'Peak Sun Power Yield',
      pulseColor: 'bg-emerald-500',
      skyPosition: '-translate-y-8',
      skyBg: 'bg-amber-300',
      skyIcon: 'sun',
      yieldVal: '12.4 kW',
      drawVal: 'Surplus Export',
      drawIconColor: 'text-emerald-400',
      batteryLiquid: 'h-[88%]',
      batteryTxt: '88%',
      gridKwh: '-5.8 kW',
      gridIconColor: 'text-emerald-500',
      glowStyle: 'inset-0 bg-[radial-gradient(circle_at_top,_#10B981,_transparent_40%)] opacity-30',
      explanation: 'Surplus solar energy spikes. The house is powered entirely from roof modules while our control systems feed excess power back into regional lines, locking in energy-export credits.'
    },
    evening: {
      time: '08:00 PM',
      title: 'Matrix Storage Shift',
      pulseColor: 'bg-indigo-500',
      skyPosition: 'translate-y-12 opacity-30',
      skyBg: 'bg-indigo-900',
      skyIcon: 'moon',
      yieldVal: '0.1 kW',
      drawVal: 'Battery Reserve',
      drawIconColor: 'text-blue-400',
      batteryLiquid: 'h-[64%]',
      batteryTxt: '64%',
      gridKwh: '0.0 kW',
      gridIconColor: 'text-slate-500',
      glowStyle: 'inset-0 bg-[radial-gradient(circle_at_top,_#6366F1,_transparent_35%)] opacity-20',
      explanation: 'Direct generation stops as evening rolls in. Instead of paying expensive peak-demand municipal utility rates, the domestic network automatically fails-over to power appliances purely from solid-state battery cores.'
    }
  };

  cycleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle button decorations
      cycleButtons.forEach(item => {
        item.classList.remove('border-amber-500', 'bg-amber-500/5', 'font-semibold');
        item.classList.add('border-transparent');
        
        // Non-active colors reset inside select label
        const phaseLabel = item.querySelector('span:first-of-type');
        if (phaseLabel) {
          phaseLabel.classList.add('text-slate-500');
          phaseLabel.classList.remove('text-amber-600');
        }
        item.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('border-amber-500', 'bg-amber-500/5', 'font-semibold');
      btn.classList.remove('border-transparent');
      
      const phaseLabel = btn.querySelector('span:first-of-type');
      if (phaseLabel) {
        phaseLabel.classList.remove('text-slate-500');
        phaseLabel.classList.add('text-amber-600');
      }
      btn.setAttribute('aria-selected', 'true');

      const step = btn.getAttribute('data-cycle-step');
      const data = cycleData[step];

      if (data) {
        // Apply transitions of numbers & metrics
        cycleStatusLight.className = `w-2 h-2 rounded-full ${data.pulseColor} animate-pulse`;
        cycleStatusTitle.textContent = data.title;
        cycleStatusTime.textContent = data.time;
        cycleYieldVal.textContent = data.yieldVal;
        cycleHouseStatus.textContent = data.drawVal;
        cycleBatteryVal.textContent = data.batteryTxt;
        cycleGridVal.textContent = data.gridKwh;
        cycleExplanation.textContent = data.explanation;

        // Custom glow style transition
        cycleGlow.className = `absolute inset-0 transition-all duration-700 pointer-events-none ${data.glowStyle}`;

        // Change battery height class
        cycleBatteryLiquid.className = `w-full bg-emerald-500 rounded-sm transition-all duration-700 ${data.batteryLiquid}`;

        // Move Sun element
        cycleSkyElement.className = `absolute top-2 w-14 h-14 rounded-full ${data.skyBg} flex items-center justify-center shadow-lg transition-all duration-700 transform ${data.skyPosition}`;
        
        // Re-inject proper skies icon depending on state
        const innerIcon = cycleSkyElement.querySelector('i');
        if (innerIcon) {
          innerIcon.setAttribute('data-lucide', data.skyIcon);
        }

        // Toggle Grid active color directions
        cycleGridIcon.className = `w-6 h-6 transition-colors duration-500 ${data.gridIconColor}`;
        cycleHouseIcon.className = `w-8 h-8 transition-colors duration-500 ${data.drawIconColor}`;

        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }
    });
  });

  // 6. Project Portfolio Category Filter Engine
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle button class borders
      filterBtns.forEach(item => {
        item.classList.remove('border-amber-400', 'text-amber-400');
        item.classList.add('border-transparent', 'text-slate-400');
        item.setAttribute('aria-selected', 'false');
      });

      btn.classList.remove('border-transparent', 'text-slate-400');
      btn.classList.add('border-amber-400', 'text-amber-400');
      btn.setAttribute('aria-selected', 'true');

      const filterCat = btn.getAttribute('data-portfolio-filter');
      
      portfolioItems.forEach(card => {
        const itemCat = card.getAttribute('data-category');
        
        if (filterCat === 'all' || itemCat === filterCat) {
          card.classList.remove('hidden');
          // Trigger slight fade scale entrance animation in CSS standard
          card.classList.add('animate-fade-in');
        } else {
          card.classList.add('hidden');
          card.classList.remove('animate-fade-in');
        }
      });
    });
  });

  // 7. Polished Testimonials Slider Logic
  const testimonialSlides = document.querySelectorAll('.testimonial-slide');
  const dotButtons = document.querySelectorAll('.slide-dot');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  let currentSlideIndex = 0;

  function showSlide(index) {
    if (index < 0) index = testimonialSlides.length - 1;
    if (index >= testimonialSlides.length) index = 0;
    
    currentSlideIndex = index;

    // Toggle active classes on sliders
    testimonialSlides.forEach((slide, idx) => {
      if (idx === currentSlideIndex) {
        slide.classList.remove('hidden');
        slide.classList.add('animate-fade-in');
      } else {
        slide.classList.add('hidden');
        slide.classList.remove('animate-fade-in');
      }
    });

    // Handle dots decoration state
    dotButtons.forEach((dot, idx) => {
      if (idx === currentSlideIndex) {
        dot.classList.remove('bg-slate-200', 'hover:bg-slate-300');
        dot.classList.add('bg-amber-500');
      } else {
        dot.classList.add('bg-slate-200', 'hover:bg-slate-300');
        dot.classList.remove('bg-amber-500');
      }
    });
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentSlideIndex - 1);
    });

    nextBtn.addEventListener('click', () => {
      showSlide(currentSlideIndex + 1);
    });

    dotButtons.forEach(dot => {
      dot.addEventListener('click', () => {
        const targetIdx = parseInt(dot.getAttribute('data-target-index'));
        showSlide(targetIdx);
      });
    });
  }

  // 8. Custom Accordion FAQs Toggles
  const accordionHeads = document.querySelectorAll('.accordion-head');
  accordionHeads.forEach(head => {
    head.addEventListener('click', () => {
      const panel = head.nextElementSibling;
      const icon = head.querySelector('i');
      const isExpanded = head.getAttribute('aria-expanded') === 'true';

      // Toggle state
      head.setAttribute('aria-expanded', !isExpanded);
      panel.classList.toggle('hidden');

      // Animate icon rotation
      if (icon) {
        if (!isExpanded) {
          icon.style.transform = 'rotate(45deg)';
          icon.classList.add('text-amber-500');
        } else {
          icon.style.transform = 'rotate(0deg)';
          icon.classList.remove('text-amber-500');
        }
      }

      // Add simple subtle wrapper border emphasis
      const wrapCard = head.parentElement;
      if (wrapCard) {
        if (!isExpanded) {
          wrapCard.classList.add('border-amber-400/40', 'shadow-md');
          wrapCard.classList.remove('border-slate-200/80');
        } else {
          wrapCard.classList.remove('border-amber-400/40', 'shadow-md');
          wrapCard.classList.add('border-slate-200/80');
        }
      }
    });
  });

  // 9. Form Validations Feedback & Success Modals Toggles
  const form = document.getElementById('proposal-form');
  const successCard = document.getElementById('con-success-card');
  const successNamePlaceholder = document.getElementById('success-client-name');
  const dismissBtn = document.getElementById('success-dismiss-btn');

  // Input hooks for field errors
  const inputName = document.getElementById('contact-name');
  const inputEmail = document.getElementById('contact-email');
  const inputPhone = document.getElementById('contact-phone');
  const inputAddress = document.getElementById('contact-address');

  const errName = document.getElementById('error-name');
  const errEmail = document.getElementById('error-email');
  const errPhone = document.getElementById('error-phone');
  const errAddress = document.getElementById('error-address');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;

      // 1. Validate full name length
      if (inputName.value.trim().length === 0) {
        errName.classList.remove('hidden');
        inputName.classList.add('border-rose-400/80', 'ring-rose-400/25');
        isValid = false;
      } else {
        errName.classList.add('hidden');
        inputName.classList.remove('border-rose-400/80', 'ring-rose-400/25');
      }

      // 2. Validate email syntax regex
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(inputEmail.value.trim())) {
        errEmail.classList.remove('hidden');
        inputEmail.classList.add('border-rose-400/80', 'ring-rose-400/25');
        isValid = false;
      } else {
        errEmail.classList.add('hidden');
        inputEmail.classList.remove('border-rose-400/80', 'ring-rose-400/25');
      }

      // 3. Validate phone number existence
      if (inputPhone.value.trim().length < 7) {
        errPhone.classList.remove('hidden');
        inputPhone.classList.add('border-rose-400/80', 'ring-rose-400/25');
        isValid = false;
      } else {
        errPhone.classList.add('hidden');
        inputPhone.classList.remove('border-rose-400/80', 'ring-rose-400/25');
      }

      // 4. Validate physical address existence
      if (inputAddress.value.trim().length === 0) {
        errAddress.classList.remove('hidden');
        inputAddress.classList.add('border-rose-400/80', 'ring-rose-400/25');
        isValid = false;
      } else {
        errAddress.classList.add('hidden');
        inputAddress.classList.remove('border-rose-400/80', 'ring-rose-400/25');
      }

      // Propose succesful action
      if (isValid) {
        successCard.classList.remove('hidden');
        successCard.classList.add('animate-fade-in');
        successNamePlaceholder.textContent = inputName.value.trim();
      }
    });

    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        form.reset();
        successCard.classList.add('hidden');
        successCard.classList.remove('animate-fade-in');
        if (billInput) {
          billInput.value = 250;
          updateEstimates();
        }
      });
    }
  }

  // 10. Rolling Clean Energy MWh Counter ticker (Incremental dynamic microdata demonstration)
  const counterElement = document.getElementById('rolling-clean-counter');
  let currentMwhCount = 152481.02;

  setInterval(() => {
    // Generate a tiny random float increment between 0.01 and 0.09 MWh clean energy produced
    const randomIncrement = Math.random() * 0.08 + 0.01;
    currentMwhCount += randomIncrement;
    
    if (counterElement) {
      counterElement.textContent = `${currentMwhCount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })} MWh`;
    }
  }, 1800);

});
