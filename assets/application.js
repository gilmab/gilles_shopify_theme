/*  ---------------------------------------------------
    Template Name: Elizabeth Clean + Male Fashion Integration
    Description: Shopify theme with Male Fashion functionality
    Author: Elizabeth Clean + Male Fashion integration
    Version: 2.0.0
    Created: Integrated Male Fashion JavaScript into Shopify theme
---------------------------------------------------------  */

'use strict';

// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function() {

    /*------------------
        Search Functionality
    --------------------*/
    const searchSwitch = document.querySelector('.search-switch');
    const searchModel = document.querySelector('.search-model');
    const searchCloseSwitch = document.querySelector('.search-close-switch');
    const searchInput = document.getElementById('search-input');

    if (searchSwitch && searchModel) {
        searchSwitch.addEventListener('click', function() {
            searchModel.style.display = 'flex';
            setTimeout(() => {
                searchModel.style.opacity = '1';
            }, 10);
        });
    }

    if (searchCloseSwitch && searchModel) {
        searchCloseSwitch.addEventListener('click', function() {
            searchModel.style.opacity = '0';
            setTimeout(() => {
                searchModel.style.display = 'none';
                if (searchInput) searchInput.value = '';
            }, 400);
        });
    }

    // Close search on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && searchModel && searchModel.style.display === 'flex') {
            searchCloseSwitch.click();
        }
    });

    /*------------------
        Mobile Menu Toggle
    --------------------*/
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');

    if (mobileMenuToggle && mobileMenu) {
        mobileMenuToggle.addEventListener('click', function() {
            mobileMenu.classList.add('active');
            if (mobileMenuOverlay) mobileMenuOverlay.classList.add('active');
        });
    }

    if (mobileMenuOverlay && mobileMenu) {
        mobileMenuOverlay.addEventListener('click', function() {
            mobileMenu.classList.remove('active');
            mobileMenuOverlay.classList.remove('active');
        });
    }

    /*------------------
        Product Image Gallery
    --------------------*/
    const productThumbs = document.querySelectorAll('.product__thumb__pic');
    const productMainImage = document.querySelector('.product__main__image img');

    productThumbs.forEach(function(thumb) {
        thumb.addEventListener('click', function() {
            const newSrc = this.querySelector('img').src.replace('compact', 'large');
            if (productMainImage) {
                productMainImage.src = newSrc;
            }
        });
    });

    /*------------------
        Quantity Controls
    --------------------*/
    const quantityInputs = document.querySelectorAll('.quantity input[type="number"]');
    
    quantityInputs.forEach(function(input) {
        const wrapper = input.parentElement;
        const incrementBtn = wrapper.querySelector('.qtybtn.inc');
        const decrementBtn = wrapper.querySelector('.qtybtn.dec');

        if (incrementBtn) {
            incrementBtn.addEventListener('click', function() {
                const currentValue = parseInt(input.value);
                input.value = currentValue + 1;
                triggerInputEvent(input);
            });
        }

        if (decrementBtn) {
            decrementBtn.addEventListener('click', function() {
                const currentValue = parseInt(input.value);
                if (currentValue > 1) {
                    input.value = currentValue - 1;
                    triggerInputEvent(input);
                }
            });
        }
    });

    /*------------------
        Cart Functions
    --------------------*/
    const addToCartForms = document.querySelectorAll('form[action="/cart/add"]');
    
    addToCartForms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const productId = formData.get('id');
            const quantity = formData.get('quantity') || 1;

            // Add to cart via AJAX
            fetch('/cart/add.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: productId,
                    quantity: parseInt(quantity)
                })
            })
            .then(response => response.json())
            .then(data => {
                // Update cart count
                updateCartCount();
                // Show success message
                showNotification('Product added to cart!', 'success');
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error adding product to cart', 'error');
            });
        });
    });

    /*------------------
        Cart Update Functions
    --------------------*/
    const cartUpdateForms = document.querySelectorAll('form[action="/cart"]');
    
    cartUpdateForms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const updates = {};
            
            // Get all quantity inputs
            const quantityInputs = form.querySelectorAll('input[name="updates[]"]');
            quantityInputs.forEach(function(input, index) {
                updates[index + 1] = parseInt(input.value);
            });

            // Update cart via AJAX
            fetch('/cart/update.js', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ updates: updates })
            })
            .then(response => response.json())
            .then(data => {
                // Reload page to show updated cart
                window.location.reload();
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error updating cart', 'error');
            });
        });
    });

    /*------------------
        Remove Cart Item
    --------------------*/
    const removeCartItemLinks = document.querySelectorAll('a[href*="/cart/change"]');
    
    removeCartItemLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const href = this.getAttribute('href');
            const lineMatch = href.match(/line=(\d+)/);
            
            if (lineMatch) {
                const line = lineMatch[1];
                
                fetch('/cart/change.js', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        line: parseInt(line),
                        quantity: 0
                    })
                })
                .then(response => response.json())
                .then(data => {
                    window.location.reload();
                })
                .catch(error => {
                    console.error('Error:', error);
                });
            }
        });
    });

    /*------------------
        Product Filter
    --------------------*/
    const filterControls = document.querySelectorAll('.filter__controls li');
    
    filterControls.forEach(function(control) {
        control.addEventListener('click', function() {
            // Remove active class from all controls
            filterControls.forEach(function(c) {
                c.classList.remove('active');
            });
            
            // Add active class to clicked control
            this.classList.add('active');
            
            // Get filter value
            const filterValue = this.getAttribute('data-filter');
            
            // Filter products (if MixItUp is available)
            if (typeof mixitup !== 'undefined') {
                const container = document.querySelector('.product__filter');
                if (container) {
                    mixitup(container).filter(filterValue);
                }
            }
        });
    });

    /*------------------
        Color/Size Selection
    --------------------*/
    const colorLabels = document.querySelectorAll('.product__color__select label');
    const sizeLabels = document.querySelectorAll('.product__details__option__size label');
    
    [...colorLabels, ...sizeLabels].forEach(function(label) {
        label.addEventListener('click', function() {
            // Remove active class from siblings
            const siblings = this.parentElement.querySelectorAll('label');
            siblings.forEach(function(sibling) {
                sibling.classList.remove('active');
            });
            
            // Add active class to clicked label
            this.classList.add('active');
        });
    });

    /*------------------
        Hero Slider (if Owl Carousel is available)
    --------------------*/
    const heroSlider = document.querySelector('.hero__slider');
    if (heroSlider && typeof $ !== 'undefined' && $.fn.owlCarousel) {
        $(heroSlider).owlCarousel({
            loop: true,
            margin: 0,
            items: 1,
            dots: false,
            nav: true,
            navText: ["<span class='arrow_left'></span>", "<span class='arrow_right'></span>"],
            animateOut: 'fadeOut',
            animateIn: 'fadeIn',
            smartSpeed: 1200,
            autoHeight: false,
            autoplay: false
        });
    }

    /*------------------
        Smooth Scrolling
    --------------------*/
    const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
    
    smoothScrollLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    /*------------------
        Back to Top Button
    --------------------*/
    const backToTopBtn = document.querySelector('.back-to-top');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });
        
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /*------------------
        Form Validation
    --------------------*/
    const forms = document.querySelectorAll('form');
    
    forms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            const requiredFields = form.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(function(field) {
                if (!field.value.trim()) {
                    isValid = false;
                    field.classList.add('error');
                } else {
                    field.classList.remove('error');
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showNotification('Please fill in all required fields', 'error');
            }
        });
    });

    /*------------------
        Utility Functions
    --------------------*/
    
    // Update cart count
    function updateCartCount() {
        fetch('/cart.js')
            .then(response => response.json())
            .then(data => {
                const cartCountElements = document.querySelectorAll('.cart-count');
                cartCountElements.forEach(function(element) {
                    element.textContent = data.item_count;
                });
                
                const cartTotalElements = document.querySelectorAll('.cart-total');
                cartTotalElements.forEach(function(element) {
                    element.textContent = formatMoney(data.total_price);
                });
            })
            .catch(error => {
                console.error('Error updating cart count:', error);
            });
    }

    // Format money
    function formatMoney(cents) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(cents / 100);
    }

    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
        `;
        
        if (type === 'success') {
            notification.style.backgroundColor = '#28a745';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#dc3545';
        } else {
            notification.style.backgroundColor = '#007bff';
        }
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Trigger input event
    function triggerInputEvent(input) {
        const event = new Event('input', { bubbles: true });
        input.dispatchEvent(event);
    }

    // Initialize cart count on page load
    updateCartCount();

});

/*------------------
    External Library Integration
--------------------*/

// Load jQuery if not already loaded
if (typeof $ === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
    script.onload = function() {
        // Initialize jQuery-dependent features
        initializeJQueryFeatures();
    };
    document.head.appendChild(script);
} else {
    initializeJQueryFeatures();
}

function initializeJQueryFeatures() {
    // jQuery-dependent features can be initialized here
    // For example: Owl Carousel, Magnific Popup, etc.
    
    // Background Set functionality
    $('.set-bg').each(function() {
        const bg = $(this).data('setbg');
        if (bg) {
            $(this).css('background-image', 'url(' + bg + ')');
        }
    });
    
    // Nice Select initialization
    if ($.fn.niceSelect) {
        $('select').niceSelect();
    }
    
    // Magnific Popup initialization
    if ($.fn.magnificPopup) {
        $('.video-popup').magnificPopup({
            type: 'iframe'
        });
    }
}