document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling for navigation links
    document.querySelectorAll('nav a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });

            // Optional: Add/remove active class for styling
            document.querySelectorAll('nav a').forEach(link => link.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Dark Mode Toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;

    // Check for user preference in localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>'; // Sun icon for dark mode
    } else {
        darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>'; // Moon icon for light mode
    }

    darkModeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        if (body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            localStorage.setItem('theme', 'light');
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });

    // Form Validation for Contact Section
    const contactForm = document.getElementById('contactForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const messageError = document.getElementById('messageError');
    const formSuccess = document.getElementById('formSuccess');

    const validateEmail = (email) => {
        // Basic email regex for format validation
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    };

    const showError = (element, message, errorDiv) => {
        element.classList.add('error-input');
        element.parentElement.classList.add('error');
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    };

    const hideError = (element, errorDiv) => {
        element.classList.remove('error-input');
        element.parentElement.classList.remove('error');
        errorDiv.textContent = '';
        errorDiv.style.display = 'none';
    };

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Prevent default form submission

        let isValid = true;

        // Name Validation
        if (nameInput.value.trim() === '') {
            showError(nameInput, 'Name is required.', nameError);
            isValid = false;
        } else {
            hideError(nameInput, nameError);
        }

        // Email Validation
        if (emailInput.value.trim() === '') {
            showError(emailInput, 'Email is required.', emailError);
            isValid = false;
        } else if (!validateEmail(emailInput.value.trim())) {
            showError(emailInput, 'Please enter a valid email address.', emailError);
            isValid = false;
        } else {
            hideError(emailInput, emailError);
        }

        // Message Validation
        if (messageInput.value.trim() === '') {
            showError(messageInput, 'Message is required.', messageError);
            isValid = false;
        } else if (messageInput.value.trim().length < 10) {
            showError(messageInput, 'Message must be at least 10 characters long.', messageError);
            isValid = false;
        }
        else {
            hideError(messageInput, messageError);
        }

        if (isValid) {
            // If validation passes, you can proceed with form submission
            // In a real application, you'd send this data to a server
            console.log('Form submitted successfully!');
            console.log('Name:', nameInput.value);
            console.log('Email:', emailInput.value);
            console.log('Message:', messageInput.value);

            formSuccess.textContent = 'Message sent successfully! Thank you.';
            formSuccess.style.display = 'block';
            contactForm.reset(); // Clear the form
            setTimeout(() => {
                formSuccess.style.display = 'none';
            }, 5000); // Hide success message after 5 seconds
        } else {
            formSuccess.style.display = 'none'; // Ensure success message is hidden if validation fails
        }
    });

    // Real-time validation as user types (optional, but good UX)
    nameInput.addEventListener('input', () => {
        if (nameInput.value.trim() !== '') {
            hideError(nameInput, nameError);
        }
    });
    emailInput.addEventListener('input', () => {
        if (emailInput.value.trim() !== '' && validateEmail(emailInput.value.trim())) {
            hideError(emailInput, emailError);
        }
    });
    messageInput.addEventListener('input', () => {
        if (messageInput.value.trim() !== '' && messageInput.value.trim().length >= 10) {
            hideError(messageInput, messageError);
        }
    });


    // Update current year in footer
    document.getElementById('currentYear').textContent = new Date().getFullYear();
});