document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================================================
       Sticky Header Navigation & Scroll Progress Indicator
       ========================================================================== */
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scroll-progress');

    window.addEventListener('scroll', () => {
        // Sticky navbar background toggling
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Scroll progress bar indicator calculation
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolledPercentage = (window.scrollY / windowHeight) * 100;
        scrollProgress.style.width = `${scrolledPercentage}%`;
    });

    /* ==========================================================================
       Mobile Navigation Menu Toggle
       ========================================================================== */
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu state on hamburger icon click
    mobileToggle.addEventListener('click', () => {
        const isOpened = mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        mobileToggle.setAttribute('aria-expanded', isOpened);
    });

    // Close the menu when any nav link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            navMenu.classList.remove('active');
            mobileToggle.setAttribute('aria-expanded', 'false');
        });
    });

    /* ==========================================================================
       Scrollspy - Highlight Active Link in Navigation Menu
       ========================================================================== */
    const sections = document.querySelectorAll('section');

    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        const offsetThreshold = window.scrollY + 120; // accounting for navigation bar height

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (offsetThreshold >= sectionTop && offsetThreshold < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            // Check if link href matches current section id
            if (link.getAttribute('href').substring(1) === currentSectionId) {
                link.classList.add('active');
            }
        });
    });

    /* ==========================================================================
       Intersection Observer for Counting Up About Stats
       ========================================================================== */
    const stats = document.querySelectorAll('.stat-num');
    const statsSection = document.querySelector('.about');
    let countersStarted = false;

    const startCounters = () => {
        stats.forEach(stat => {
            const targetVal = parseInt(stat.getAttribute('data-val'), 10);
            let currentVal = 0;
            // Determine duration based on how large the target is
            const incrementTime = targetVal > 100 ? 10 : 60;
            const stepValue = Math.ceil(targetVal / 100);

            const updateCounter = setInterval(() => {
                currentVal += stepValue;
                if (currentVal >= targetVal) {
                    stat.textContent = targetVal;
                    clearInterval(updateCounter);
                } else {
                    stat.textContent = currentVal;
                }
            }, incrementTime);
        });
    };

    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    startCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        observer.observe(statsSection);
    }

    /* ==========================================================================
       Gallery Filtering Logic
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state class on buttons
            filterButtons.forEach(button => button.classList.remove('active'));
            btn.classList.add('active');

            const filterType = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                // Animating out before hiding
                item.style.opacity = '0';
                item.style.transform = 'scale(0.85)';
                item.style.pointerEvents = 'none';

                setTimeout(() => {
                    if (filterType === 'all' || itemCategory === filterType) {
                        item.style.display = 'block';
                        // Trigger reflow for transition
                        item.offsetHeight;
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                        item.style.pointerEvents = 'auto';
                        item.style.transition = 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                    } else {
                        item.style.display = 'none';
                    }
                }, 200);
            });
        });
    });

    /* ==========================================================================
       Gallery Lightbox / Popup Functionality
       ========================================================================== */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    let activeItems = [];
    let currentImageIndex = 0;

    // Filter to currently displayed items
    const getActiveGalleryItems = () => {
        activeItems = Array.from(galleryItems).filter(item => item.style.display !== 'none');
    };

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            getActiveGalleryItems();
            currentImageIndex = activeItems.indexOf(item);
            openLightbox(item);
        });
    });

    const openLightbox = (item) => {
        const img = item.querySelector('img');
        const captionText = img.getAttribute('alt');
        
        lightboxImg.src = img.src;
        lightboxCaption.textContent = captionText;
        
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Lock scrolling
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Unlock scrolling
    };

    lightboxClose.addEventListener('click', closeLightbox);
    
    // Close when clicking outside content area
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Navigate to next/prev images in filtered set
    const navigateLightbox = (direction) => {
        if (activeItems.length <= 1) return;

        if (direction === 'next') {
            currentImageIndex = (currentImageIndex + 1) % activeItems.length;
        } else if (direction === 'prev') {
            currentImageIndex = (currentImageIndex - 1 + activeItems.length) % activeItems.length;
        }

        const nextItem = activeItems[currentImageIndex];
        const nextImg = nextItem.querySelector('img');

        // Apply quick opacity transition to avoid harsh swap visual
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = nextImg.src;
            lightboxCaption.textContent = nextImg.getAttribute('alt');
            lightboxImg.style.opacity = '1';
        }, 150);
    };

    lightboxNext.addEventListener('click', () => navigateLightbox('next'));
    lightboxPrev.addEventListener('click', () => navigateLightbox('prev'));

    // Keyboard bindings for the lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            closeLightbox();
        } else if (e.key === 'ArrowRight') {
            navigateLightbox('next');
        } else if (e.key === 'ArrowLeft') {
            navigateLightbox('prev');
        }
    });

    /* ==========================================================================
       Booking Form Validation & Dynamic Feedback Success Simulation
       ========================================================================== */
    const bookingForm = document.getElementById('booking-form');
    const successScreen = document.getElementById('success-screen');
    const userNameElement = document.getElementById('user-name');
    const userEventElement = document.getElementById('user-event');
    const userDateElement = document.getElementById('user-date');
    const userContactElement = document.getElementById('user-contact');
    const resetFormBtn = document.getElementById('reset-form-btn');
    const submitBtn = document.getElementById('submit-btn');

    // Basic regex checks for validation
    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    };

    const validatePhone = (phone) => {
        const re = /^[\d\s\-\+\(\)\.]{7,20}$/;
        return re.test(phone);
    };

    const checkField = (field, validationFn = null) => {
        const parentField = field.closest('.form-field');
        const val = field.value.trim();
        let isValid = val !== '';

        if (isValid && validationFn) {
            isValid = validationFn(val);
        }

        if (isValid) {
            parentField.classList.remove('invalid');
        } else {
            parentField.classList.add('invalid');
        }

        return isValid;
    };

    // Attach real-time validation feedback to inputs
    const inputs = bookingForm.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            if (input.id === 'email') {
                checkField(input, validateEmail);
            } else if (input.id === 'phone') {
                checkField(input, validatePhone);
            } else {
                checkField(input);
            }
        });
    });

    // Form submission processing
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameField = document.getElementById('name');
        const phoneField = document.getElementById('phone');
        const emailField = document.getElementById('email');
        const eventTypeField = document.getElementById('event_type');
        const eventDateField = document.getElementById('event_date');
        const guestCountField = document.getElementById('guest_count');
        const messageField = document.getElementById('message');

        const isNameValid = checkField(nameField);
        const isPhoneValid = checkField(phoneField, validatePhone);
        const isEmailValid = checkField(emailField, validateEmail);
        const isEventValid = checkField(eventTypeField);
        const isDateValid = checkField(eventDateField);
        const isGuestValid = checkField(guestCountField) && (parseInt(guestCountField.value, 10) >= 1);
        const isMessageValid = checkField(messageField);

        const isFormValid = isNameValid && isPhoneValid && isEmailValid && isEventValid && isDateValid && isGuestValid && isMessageValid;

        if (isFormValid) {
            // Save original button layout and show sending loader
            const originalBtnContent = submitBtn.innerHTML;
            submitBtn.innerHTML = `<span>Sending Request...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
            submitBtn.disabled = true;

            const formData = new FormData(bookingForm);

            // POST to Web3Forms API
            fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData
            })
            .then(async (response) => {
                let resData = await response.json();
                if (response.status === 200) {
                    // Populate success screen and display it
                    userNameElement.textContent = nameField.value.trim();
                    userEventElement.textContent = eventTypeField.value;
                    userDateElement.textContent = eventDateField.value;
                    userContactElement.textContent = `${emailField.value.trim()} or ${phoneField.value.trim()}`;
                    
                    successScreen.classList.add('active');
                } else {
                    console.error("Web3Forms error response:", resData);
                    alert(resData.message || "Something went wrong. Please check your Web3Forms access key.");
                }
            })
            .catch((error) => {
                console.error("Submission failed:", error);
                alert("Network error. Please check your internet connection and try again.");
            })
            .finally(() => {
                // Restore button back to normal
                submitBtn.innerHTML = originalBtnContent;
                submitBtn.disabled = false;
            });
        }
    });

    // Reset Success Overlay to show empty Form
    resetFormBtn.addEventListener('click', () => {
        successScreen.classList.remove('active');
        bookingForm.reset();
        
        // Clear any leftover invalid indicators
        const formFields = bookingForm.querySelectorAll('.form-field');
        formFields.forEach(field => field.classList.remove('invalid'));
    });
});
