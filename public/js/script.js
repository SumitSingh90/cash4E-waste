// Sample product data with images
const products = [
    {
        id: 1,
        name: "Used Laptops (Batch of 5)",
        price: "₹19990",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "computers"
    },
    {
        id: 2,
        name: "Smartphones (Various Models)",
        price: "₹7599",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "phones"
    },
    {
        id: 3,
        name: "LCD Monitors (20 units)",
        price: "₹17000",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1586210579191-33b45e38fa2c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "computers"
    },
    {
        id: 4,
        name: "Lithium Batteries (25kg)",
        price: "₹2500",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "batteries"
    },
    {
        id: 5,
        name: "LED TVs (Various Sizes)",
        price: "₹5000",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "tvs"
    },
    {
        id: 6,
        name: "Computer Parts (Mixed)",
        price: "₹1299",
        location: "IMS Ghaziabad",
        image: "https://images.unsplash.com/photo-1562408590-e32931084e23?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=500&q=80",
        type: "computers"
    }
];

// Initialize products
function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
    <div class="product-img">
        <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="product-info">
        <h4>${product.name}</h4>
        <p>Good condition e-waste ready for recycling or refurbishment.</p>
        <div class="product-meta">
            <div class="product-price">${product.price}</div>
            <div class="product-location">
                <i class="fas fa-map-marker-alt"></i> ${product.location}
            </div>
        </div>
    </div>
    `;
        productsGrid.appendChild(productCard);
    });
}

// Initialize map
function initMap() {
    const map = L.map('map').setView([40.7128, -74.0060], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Add markers for e-waste locations
    const locations = [
        { lat: 40.713, lng: -74.006, name: "E-Waste Center NYC" },
        { lat: 40.715, lng: -74.012, name: "Green Electronics Recycling" },
        { lat: 40.719, lng: -74.001, name: "Tech Renew" },
        { lat: 40.708, lng: -74.003, name: "Eco Tech Disposal" },
        { lat: 40.717, lng: -74.009, name: "Recycle Tech Hub" }
    ];

    locations.forEach(location => {
        L.marker([location.lat, location.lng])
            .addTo(map)
            .bindPopup(`<b>${location.name}</b><br>E-waste drop-off location`);
    });
}

// Initialize filter buttons
function initFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            // In a real implementation, you would filter products here
            console.log(`Filtering by: ${button.textContent}`);
        });
    });
}

// Modal functionality
function initModals() {
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closeButtons = document.querySelectorAll('.close-modal');
    const switchToSignup = document.getElementById('switchToSignup');
    const switchToLogin = document.getElementById('switchToLogin');

    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'flex';
    });

    signupBtn.addEventListener('click', () => {
        signupModal.style.display = 'flex';
    });

    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            loginModal.style.display = 'none';
            signupModal.style.display = 'none';
            chatbotWindow.style.display = 'none';
        });
    });

    switchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginModal.style.display = 'none';
        signupModal.style.display = 'flex';
    });

    switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupModal.style.display = 'none';
        loginModal.style.display = 'flex';
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
        if (e.target === signupModal) {
            signupModal.style.display = 'none';
        }
    });

}

// AI Chatbot functionality
function initChatbot() {
    const chatbotButton = document.getElementById('chatbotButton');
    const chatbotWindow = document.getElementById('chatbotWindow');
    const chatbotSend = document.getElementById('chatbotSend');
    const chatbotInput = document.getElementById('chatbotInput');
    const chatbotMessages = document.getElementById('chatbotMessages');

    chatbotButton.addEventListener('click', () => {
        chatbotWindow.style.display = 'flex';
    });

    chatbotSend.addEventListener('click', sendMessage);
    chatbotInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    function sendMessage() {
        const message = chatbotInput.value.trim();
        if (message) {
            // Add user message
            addMessage(message, 'user');
            chatbotInput.value = '';

            // Simulate AI response
            setTimeout(() => {
                let response = "I'm sorry, I didn't understand that. How can I assist with e-waste disposal?";

                if (message.toLowerCase().includes('recycle') || message.toLowerCase().includes('dispose')) {
                    response = "We can help you recycle e-waste responsibly! You can list items for sale on our marketplace or find nearby recycling centers on the map.";
                } else if (message.toLowerCase().includes('price') || message.toLowerCase().includes('value')) {
                    response = "The value of e-waste depends on the type and condition. Computers and smartphones typically have higher value. List your items to receive offers.";
                } else if (message.toLowerCase().includes('pickup') || message.toLowerCase().includes('collect')) {
                    response = "We offer pickup services for larger e-waste items. After listing your items, buyers can arrange for pickup through our platform.";
                } else if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
                    response = "Hello! I'm your E-Waste Assistant. I can help you with questions about selling, recycling, or disposing of electronic waste.";
                }

                addMessage(response, 'bot');
            }, 1000);
        }
    }

    function addMessage(text, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message');
        messageElement.classList.add(sender + '-message');
        messageElement.textContent = text;
        chatbotMessages.appendChild(messageElement);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    initMap();
    initFilters();
    initModals();
    initChatbot();

    // Add click event to hero list button
    document.getElementById('heroListBtn').addEventListener('click', () => {
        document.getElementById('signupModal').style.display = 'flex';
    });
});






