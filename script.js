document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animation using Intersection Observer
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealOptions = {
        threshold: 0.15, // Trigger when 15% of the element is visible
        rootMargin: '0px 0px -50px 0px' // Slightly trigger before it reaches the exact viewport bottom
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once revealed if you want it to happen only once
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Handle cart quick add buttons
    const quickAddButtons = document.querySelectorAll('.quick-add');
    const cartCountElement = document.querySelector('.cart-count');
    let cartCount = 0;

    quickAddButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Increment cart count
            cartCount++;
            cartCountElement.textContent = cartCount;
            
            // Visual feedback on button
            const originalText = button.textContent;
            button.textContent = 'ADDED!';
            button.style.backgroundColor = 'var(--primary)';
            button.style.color = 'var(--white)';
            button.style.borderColor = 'var(--primary)';
            
            // Pop animation for cart icon
            cartCountElement.parentElement.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartCountElement.parentElement.style.transform = 'scale(1)';
            }, 200);

            // Reset button text after 2 seconds
            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '';
                button.style.color = '';
                button.style.borderColor = '';
            }, 2000);
            
            // Stop propagation so we don't open the modal if we just quick added
            e.stopPropagation();
        });
    });

    // Modal Logic
    const modal = document.getElementById('productModal');
    const modalMainContent = document.getElementById('modalMainContent');
    const closeBtn = document.getElementById('closeModalBtn');
    const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
    const productCards = document.querySelectorAll('.product-card');
    
    // View containers
    const viewProduct = document.getElementById('view-product');
    const viewCheckout = document.getElementById('view-checkout');
    
    // Product Modal Elements
    const modalImage = document.getElementById('modalProductImage');
    const modalBadge = document.getElementById('modalProductBadge');
    const modalTitle = document.getElementById('modalProductTitle');
    const modalPrice = document.getElementById('modalProductPrice');
    
    // Checkout Elements
    const cartItemImage = document.getElementById('cartItemImage');
    const cartItemName = document.getElementById('cartItemName');
    const cartItemSize = document.getElementById('cartItemSize');
    const cartItemPrice = document.getElementById('cartItemPrice');
    const summarySubtotal = document.getElementById('summarySubtotal');
    const summaryTotal = document.getElementById('summaryTotal');
    const qtyValue = document.getElementById('qtyValue');
    const payBtn = document.getElementById('payBtn');
    
    // State
    let currentProductPrice = 0;
    let currentQty = 1;
    
    // Helper to format currency
    const formatPrice = (price) => '₹' + price.toLocaleString('en-IN');
    
    // Helper to parse price string to number
    const parsePrice = (priceStr) => parseInt(priceStr.replace(/[^0-9]/g, ''), 10);
    
    // Open Modal (Product View)
    productCards.forEach(card => {
        card.addEventListener('click', () => {
            const name = card.getAttribute('data-name');
            const price = card.getAttribute('data-price');
            const image = card.getAttribute('data-image');
            const badge = card.getAttribute('data-badge');
            
            modalTitle.textContent = name;
            modalPrice.textContent = price;
            modalImage.src = image;
            
            if (badge) {
                modalBadge.textContent = badge;
                modalBadge.style.display = 'inline-block';
            } else {
                modalBadge.style.display = 'none';
            }
            
            // Reset to product view
            viewProduct.classList.add('active');
            viewCheckout.classList.remove('active');
            modalMainContent.classList.remove('checkout-mode');
            document.getElementById('orderSummaryBox').style.display = 'block';
            document.querySelector('.checkout-header').style.display = 'block';
            
            // Reset checkout state
            document.getElementById('step-cart').classList.add('active');
            document.getElementById('step-shipping').classList.remove('active');
            document.getElementById('step-payment').classList.remove('active');
            document.getElementById('step-success').classList.remove('active');
            
            document.getElementById('step1-tab').classList.add('active');
            document.getElementById('step2-tab').classList.remove('active');
            document.getElementById('step3-tab').classList.remove('active');
            
            currentQty = 1;
            qtyValue.textContent = currentQty;
            
            modal.classList.add('active');
        });
    });
    
    // Close Modal functions
    const closeModal = () => {
        modal.classList.remove('active');
    };
    
    closeBtn.addEventListener('click', closeModal);
    closeCheckoutBtn.addEventListener('click', closeModal);
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Size Selection
    const sizeBtns = document.querySelectorAll('.size-btn');
    sizeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            sizeBtns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
        });
    });
    
    // Modal Add to Cart -> Transition to Checkout
    const modalAddCartBtn = document.getElementById('modalAddCartBtn');
    modalAddCartBtn.addEventListener('click', () => {
        const selectedSize = document.querySelector('.size-btn.selected');
        if (!selectedSize) {
            alert('Please select a size first.');
            return;
        }
        
        // Update Cart Data
        currentProductPrice = parsePrice(modalPrice.textContent);
        cartItemImage.src = modalImage.src;
        cartItemName.textContent = modalTitle.textContent;
        cartItemSize.textContent = 'Size: ' + selectedSize.textContent;
        
        updateTotals();
        
        // Switch to Checkout View
        viewProduct.classList.remove('active');
        viewCheckout.classList.add('active');
        modalMainContent.classList.add('checkout-mode');
    });
    
    // Quantity logic
    const updateTotals = () => {
        const total = currentProductPrice * currentQty;
        const formattedTotal = formatPrice(total);
        cartItemPrice.textContent = formattedTotal;
        summarySubtotal.textContent = formattedTotal;
        summaryTotal.textContent = formattedTotal;
        payBtn.textContent = 'PAY ' + formattedTotal;
    };
    
    document.getElementById('qtyMinus').addEventListener('click', () => {
        if (currentQty > 1) {
            currentQty--;
            qtyValue.textContent = currentQty;
            updateTotals();
        }
    });
    
    document.getElementById('qtyPlus').addEventListener('click', () => {
        currentQty++;
        qtyValue.textContent = currentQty;
        updateTotals();
    });
    
    // Checkout Navigation Logic
    const stepCart = document.getElementById('step-cart');
    const stepShipping = document.getElementById('step-shipping');
    const stepPayment = document.getElementById('step-payment');
    const stepSuccess = document.getElementById('step-success');
    
    const tab1 = document.getElementById('step1-tab');
    const tab2 = document.getElementById('step2-tab');
    const tab3 = document.getElementById('step3-tab');
    
    // Continue to Shipping
    document.getElementById('continueToShippingBtn').addEventListener('click', () => {
        stepCart.classList.remove('active');
        stepShipping.classList.add('active');
        tab1.classList.remove('active');
        tab2.classList.add('active');
    });
    
    // Back to Cart
    document.getElementById('backToCartBtn').addEventListener('click', () => {
        stepShipping.classList.remove('active');
        stepCart.classList.add('active');
        tab2.classList.remove('active');
        tab1.classList.add('active');
    });
    
    // Continue to Payment
    document.getElementById('continueToPaymentBtn').addEventListener('click', () => {
        // Simple validation check (html5 required doesn't trigger automatically on button type="button")
        const form = document.getElementById('shippingForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // Populate city/state to summary
        const cityInputs = form.querySelectorAll('input');
        const city = cityInputs[3] ? cityInputs[3].value : 'Mumbai';
        const state = cityInputs[4] ? cityInputs[4].value : 'MH';
        document.getElementById('summaryAddressText').textContent = `${city}, ${state}`;
        
        stepShipping.classList.remove('active');
        stepPayment.classList.add('active');
        tab2.classList.remove('active');
        tab3.classList.add('active');
    });
    
    // Back to Shipping
    document.getElementById('backToShippingBtn').addEventListener('click', () => {
        stepPayment.classList.remove('active');
        stepShipping.classList.add('active');
        tab3.classList.remove('active');
        tab2.classList.add('active');
    });
    
    // Payment Tabs
    const payTabs = document.querySelectorAll('.pay-tab');
    payTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            payTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });
    
    // Process Payment -> Success
    payBtn.addEventListener('click', () => {
        const form = document.getElementById('paymentForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // Hide order summary for clean success screen
        document.getElementById('orderSummaryBox').style.display = 'none';
        
        // Show success screen
        stepPayment.classList.remove('active');
        stepSuccess.classList.add('active');
        document.querySelector('.checkout-header').style.display = 'none';
        
        // Generate random order number
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        document.getElementById('orderNumberDisplay').textContent = `DA-${randomNum}`;
        
        // Increment global cart count as real visual feedback of order completion
        cartCount++;
        cartCountElement.textContent = cartCount;
        cartCountElement.parentElement.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartCountElement.parentElement.style.transform = 'scale(1)';
        }, 200);
    });
});
