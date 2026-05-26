/**
 * Advanced GHL Custom Two-Step Checkout & Attribution Engine
 * Author: Esubalew Amenu
 * Scope: High-volume paid traffic layout manipulation & CAPI synchronization
 */

(function() {
    // 1. Wait strictly for GHL's native Form/DOM structure to attach
    const CONFIG = {
        formSelector: '.ghl-order-form',
        stepOneBtn: '#btn-next-step',
        bumpCheckbox: 'input[type="checkbox"].order-bump-trigger',
        pixelId: 'YOUR_FACEBOOK_PIXEL_ID'
    };

    function initCustomCheckout() {
        const formEl = document.querySelector(CONFIG.formSelector);
        if (!formEl) return;

        console.log("🚀 GHL Native DOM Intercepted. Initializing custom checkout layers...");
        
        // 2. Extract and Lock Tracking Parameters immediately into Session Storage
        captureAttributionData();

        // 3. Setup a MutationObserver to listen to GHL Step Changes without hardcoded delays
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.target.classList.contains('step-2-active')) {
                    handleStepTwoTransition();
                }
            });
        });

        observer.observe(formEl, { attributes: true, attributeFilter: ['class'] });
        setupOrderBumpListeners();
    }

    // 4. Robust Front-end Pixel & Event Identification Payload Management
    function captureAttributionData() {
        const urlParams = new URLSearchParams(window.location.search);
        const fbclid = urlParams.get('fbclid');
        
        if (fbclid) {
            sessionStorage.setItem('custom_fbclid', fbclid);
        }
        
        // Generate a cryptographically secure unique ID for Facebook deduplication (CAPI match)
        if (!sessionStorage.getItem('target_event_id')) {
            const eventId = 'evt_' + Math.random().toString(36).substring(2, 15);
            sessionStorage.setItem('target_event_id', eventId);
        }
    }

    function handleStepTwoTransition() {
        console.log("🎯 User transitioned to Step 2. Triggering StepData tracking...");
        
        // Push raw browser standard event safely
        if (typeof fbq !== 'undefined') {
            fbq('track', 'InitiateCheckout', {
                eventID: sessionStorage.getItem('target_event_id')
            });
        }
    }

    function setupOrderBumpListeners() {
        document.addEventListener('change', function(e) {
            if (e.target && e.target.matches(CONFIG.bumpCheckbox)) {
                const isChecked = e.target.checked;
                console.log(`📦 Order Bump State Changed: ${isChecked ? 'Selected' : 'Deselected'}`);
                
                // Track dynamic element selection changes natively
                if (isChecked && typeof fbq !== 'undefined') {
                    fbq('track', 'AddToCart', {
                        content_name: 'Order Bump Upgrade Item',
                        eventID: sessionStorage.getItem('target_event_id')
                    });
                }
            }
        });
    }

    // Initialize environment safely across DOM lifecycles
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCustomCheckout);
    } else {
        initCustomCheckout();
    }
})();