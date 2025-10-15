document.addEventListener('DOMContentLoaded', () => {
    "use strict";

    /**
     * Load Header and Footer Components
     */
    const loadComponent = (url, elementId) => {
        fetch(url)
            .then(response => response.text())
            .then(data => {
                const element = document.getElementById(elementId);
                if (element) {
                    element.innerHTML = data;
                }
                // After loading the header, initialize its specific scripts
                if (elementId === 'header-placeholder') {
                    initializeNavbar();
                }
            });
    };

    /**
     * Navbar shrink function - To be called after header is loaded
     */
    const initializeNavbar = () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            const handleScroll = () => {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                    navbar.classList.remove('navbar-dark');
                    navbar.classList.add('navbar-light');
                } else {
                    navbar.classList.remove('scrolled');
                    navbar.classList.remove('navbar-light');
                    navbar.classList.add('navbar-dark');
                }
            };
            window.addEventListener('scroll', handleScroll);
            handleScroll(); // Set initial state
        }
    };

    // Load header and footer into their placeholders
    loadComponent('header.html', 'header-placeholder');
    loadComponent('footer.html', 'footer-placeholder');

    /**
     * Simple Client-Side Router
     */
    const contentElement = document.getElementById('page-content');

    const routes = {
        '/': 'index.html',
        '/presbiterio': 'presbiterio.html',
        '/nossas-igrejas': 'nossas-igrejas.html',
        '/visao-e-missao': 'visao-e-missao.html',
        '/declaracao-de-fe': 'declaracao-de-fe.html',
        '/afirmacoes-e-negacoes': 'afirmacoes-e-negacoes.html'
    };

    const navigate = (path) => {
        history.pushState({}, '', path);
        loadContent(path);
    };

    const loadContent = async (path) => {
        const route = routes[path] || 'index.html'; // Default to index.html if route not found
        const response = await fetch(route);
        const text = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, 'text/html');
        const newContent = doc.getElementById('page-content').innerHTML;
        contentElement.innerHTML = newContent;
        window.scrollTo(0, 0); // Scroll to top after loading new content
        initializePageScripts(); // Re-run scripts for the new content
    };

    window.addEventListener('popstate', () => {
        loadContent(window.location.pathname);
    });

    document.body.addEventListener('click', e => {
        const anchor = e.target.closest('a');
        if (!anchor) {
            return;
        }

        const href = anchor.getAttribute('href');

        if (href.startsWith('/')) {
            e.preventDefault();
            navigate(href);
        } else if (href.startsWith('#')) {
            const targetElement = document.querySelector(href);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });

    // Initial content load
    // Prevents redundant content loading on the homepage to fix anchor links
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
        initializePageScripts();
    } else {
        loadContent(window.location.pathname);
    }

    function initializePageScripts() {
    /**
     * Hero Carousel - Only runs if slides are present on the page
     */
    const slides = document.querySelectorAll('.hero-slides .slide');
    if (slides.length > 0) {
        let currentSlide = 0;
        const slideInterval = 6000; // 6 segundos

        function nextSlide() {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }

    if (slides.length > 1) {
        setInterval(nextSlide, slideInterval);
    }
}

/**
 * Verse of the Day with Caching
 */
const verseContainer = document.getElementById('verse-text');
if (verseContainer) {
    const displayVerse = (verse) => {
        document.getElementById('verse-text').textContent = `"${verse.text}"`;
        document.getElementById('verse-reference').textContent = verse.reference;
    };

    const fetchAndCacheVerse = () => {
        const apiUrl = 'https://bible-api.com/?random=verse&translation=almeida';
        const today = new Date().toISOString().split('T')[0]; // Get date as 'YYYY-MM-DD'

        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                const verse = {
                    text: data.text,
                    reference: data.reference
                };
                // Cache the new verse with today's date
                localStorage.setItem('verseOfTheDay', JSON.stringify({ date: today, verse: verse }));
                displayVerse(verse);
            })
            .catch(error => {
                console.error("Erro ao buscar o versículo do dia:", error);
                // Display a fallback verse in case of API error
                const fallbackVerse = {
                    text: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.",
                    reference: "João 3:16"
                };
                displayVerse(fallbackVerse);
            });
    };

    const loadVerseOfTheDay = () => {
        const today = new Date().toISOString().split('T')[0];
        const cachedData = localStorage.getItem('verseOfTheDay');

        if (cachedData) {
            const { date, verse } = JSON.parse(cachedData);
            // If the cached verse is from today, display it
            if (date === today) {
                displayVerse(verse);
                return;
            }
        }
        // Otherwise, fetch a new one
        fetchAndCacheVerse();
    };

    loadVerseOfTheDay();
    }
}
});
