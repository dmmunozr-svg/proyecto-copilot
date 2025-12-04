// ========================================
// SCRIPT PRINCIPAL DEL BLOG
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('Blog de Arquitectura de Software Cargado');
    
    // Inicializar funcionalidades
    initializeNavigation();
    initializeScrollEffects();
    initializeTableOfContents();
    initializeCodeHighlight();
});

// ========================================
// NAVEGACIÓN ACTIVA
// ========================================

function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const currentPage = window.location.pathname;
    
    navLinks.forEach(link => {
        // Obtener la ruta del href
        const href = link.getAttribute('href');
        
        // Comparar rutas
        if (currentPage.includes(href) || 
            (currentPage.endsWith('index.html') && href === '../index.html') ||
            (currentPage.endsWith('/') && href === '../index.html')) {
            link.classList.add('active');
        }
    });
}

// ========================================
// EFECTOS DE SCROLL
// ========================================

function initializeScrollEffects() {
    // Smooth scroll para enlaces internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Animación al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observar secciones
    document.querySelectorAll('.post-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

// ========================================
// TABLA DE CONTENIDOS
// ========================================

function initializeTableOfContents() {
    const postBody = document.querySelector('.post-body');
    if (!postBody) return;

    const headings = postBody.querySelectorAll('h2');
    
    if (headings.length === 0) return;

    // Crear contenedor de tabla de contenidos
    const toc = document.createElement('div');
    toc.className = 'table-of-contents';
    toc.innerHTML = '<h3>Contenidos de este post</h3><ul></ul>';
    
    const tocList = toc.querySelector('ul');

    headings.forEach((heading, index) => {
        // Asignar ID si no lo tiene
        if (!heading.id) {
            heading.id = `section-${index}`;
        }

        // Crear enlace en tabla de contenidos
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${heading.id}`;
        a.textContent = heading.textContent;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            heading.scrollIntoView({ behavior: 'smooth' });
        });
        li.appendChild(a);
        tocList.appendChild(li);
    });

    // Insertar tabla de contenidos al inicio del post
    postBody.insertBefore(toc, postBody.firstChild);
}

// ========================================
// RESALTADO DE CÓDIGO
// ========================================

function initializeCodeHighlight() {
    const codeExamples = document.querySelectorAll('.code-example');
    
    codeExamples.forEach((example, index) => {
        // Agregar número de ejemplo
        const header = document.createElement('div');
        header.className = 'code-header';
        header.innerHTML = `<span>Ejemplo ${index + 1}</span><button class="copy-btn">Copiar</button>`;
        example.insertBefore(header, example.firstChild);

        // Funcionalidad de copiar
        const copyBtn = header.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            const text = example.innerText.replace('Ejemplo ' + (index + 1) + ' Copiar', '');
            navigator.clipboard.writeText(text).then(() => {
                copyBtn.textContent = '¡Copiado!';
                setTimeout(() => {
                    copyBtn.textContent = 'Copiar';
                }, 2000);
            });
        });
    });
}

// ========================================
// UTILIDADES
// ========================================

// Función para registrar eventos (analytics básico)
function trackEvent(category, action, label) {
    console.log(`Event: ${category} - ${action} - ${label}`);
    // Aquí se podría enviar a Google Analytics u otro servicio
}

// Rastrear clics en posts
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('read-more')) {
        const postTitle = e.target.closest('.post-card')?.querySelector('h3')?.textContent;
        trackEvent('Posts', 'Click', postTitle);
    }
});

// ========================================
// FUNCIONES AUXILIARES
// ========================================

// Obtener parámetro de URL
function getUrlParameter(name) {
    const url = new URL(window.location);
    return url.searchParams.get(name);
}

// Validar si el navegador soporta características requeridas
function checkBrowserSupport() {
    const features = {
        'IntersectionObserver': typeof IntersectionObserver !== 'undefined',
        'Fetch API': typeof fetch !== 'undefined',
        'CSS Grid': CSS.supports('display', 'grid')
    };

    Object.entries(features).forEach(([feature, supported]) => {
        if (!supported) {
            console.warn(`Característica no soportada: ${feature}`);
        }
    });
}

// Ejecutar verificación al cargar
checkBrowserSupport();

// ========================================
// ALMACENAMIENTO LOCAL
// ========================================

// Guardar progreso de lectura
function saveReadProgress() {
    const postTitle = document.querySelector('.post-header h1')?.textContent;
    if (postTitle) {
        const scrollProgress = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        localStorage.setItem(`progress_${postTitle}`, Math.round(scrollProgress));
    }
}

// Restaurar progreso
function restoreReadProgress() {
    const postTitle = document.querySelector('.post-header h1')?.textContent;
    if (postTitle) {
        const savedProgress = localStorage.getItem(`progress_${postTitle}`);
        if (savedProgress && parseInt(savedProgress) > 0) {
            const scrollHeight = (parseInt(savedProgress) / 100) * (document.documentElement.scrollHeight - window.innerHeight);
            window.scrollTo(0, scrollHeight);
        }
    }
}

window.addEventListener('scroll', () => {
    saveReadProgress();
});

window.addEventListener('load', () => {
    restoreReadProgress();
});

// ========================================
// MODO OSCURO (OPCIONAL)
// ========================================

// Verificar preferencia del sistema
function initializeDarkMode() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedMode = localStorage.getItem('darkMode');
    
    if (savedMode) {
        if (savedMode === 'true') {
            enableDarkMode();
        }
    } else if (prefersDark) {
        enableDarkMode();
    }
}

function enableDarkMode() {
    document.body.classList.add('dark-mode');
    localStorage.setItem('darkMode', 'true');
}

function disableDarkMode() {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('darkMode', 'false');
}

// Inicializar modo oscuro al cargar
initializeDarkMode();

console.log('Script del blog inicializado correctamente');
