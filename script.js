// ===============================================
// PORTAFOLIO PROFESIONAL - SCRIPT PRINCIPAL
// ===============================================

// Variables globales
let currentTheme = 'light';
let projects = [];
let isLoading = true;
let selectedProjectId = null; // Nueva variable para proyecto seleccionado

// Elementos del DOM
const body = document.body;
const loadingScreen = document.querySelector('.loading-screen');
const progressBar = document.querySelector('.progress-bar');
const themeToggle = document.getElementById('themeToggle');
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');
const backToTop = document.getElementById('backToTop');
const projectModal = document.getElementById('projectModal');
const addProjectModal = document.getElementById('addProjectModal');
const projectForm = document.getElementById('projectForm');
const addProjectBtn = document.getElementById('addProjectBtn');
const cancelAddProject = document.getElementById('cancelAddProject');
const modalClose = document.getElementById('modalClose');
const addModalClose = document.getElementById('addModalClose');
const typewriter = document.getElementById('typewriter');
const projectsGrid = document.querySelector('.projects-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const contactForm = document.getElementById('contactForm');
const editProjectBtn = document.getElementById('editProjectBtn'); // Nuevo elemento
const deleteProjectBtn = document.getElementById('deleteProjectBtn'); // Nuevo elemento

// NUEVAS VARIABLES PARA FILTRO AVANZADO
const advancedFilterSelect = document.getElementById('advanced-project-filter');
const clearFilterBtn = document.getElementById('clearFilterBtn');
const projectCountSpan = document.getElementById('projectCount');
const filterStatusSpan = document.getElementById('filterStatus');
const activeFilterText = document.getElementById('activeFilterText');

// ===============================================
// 1. LOADING SCREEN ANIMADO
// ===============================================

function simulateLoading() {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    isLoading = false;
                    initPortfolio();
                }, 600);
            }, 500);
        }
        progressBar.style.width = `${progress}%`;
    }, 100);
}

// ===============================================
// 2. TEMA OSCURO/CLARO - MEJORADO
// ===============================================

function initTheme() {
    // Cargar tema guardado
    const savedTheme = localStorage.getItem('portfolio-theme') || 'light';
    applyTheme(savedTheme);
    
    // Event listener para el botón
    if (themeToggle) {
        themeToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            applyTheme(newTheme);
            localStorage.setItem('portfolio-theme', newTheme);
        });
    }
}

function applyTheme(theme) {
    currentTheme = theme;
    
    // Aplicar a html y body
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    
    // Actualizar icono
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            if (theme === 'dark') {
                icon.className = 'fas fa-sun';
            } else {
                icon.className = 'fas fa-moon';
            }
        }
    }
    
    console.log('Tema aplicado:', theme);
}

function setTheme(theme) {
    applyTheme(theme);
}

// ===============================================
// 3. CURSOR PERSONALIZADO
// ===============================================

function initCustomCursor() {
    document.addEventListener('mousemove', (e) => {
        cursorDot.style.left = `${e.clientX}px`;
        cursorDot.style.top = `${e.clientY}px`;
        
        cursorOutline.style.left = `${e.clientX}px`;
        cursorOutline.style.top = `${e.clientY}px`;
    });
    
    // Efecto al pasar sobre elementos interactivos
    const interactiveElements = document.querySelectorAll('a, button, .project-card, .skill-item, .contact-card');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursorOutline.style.width = '60px';
            cursorOutline.style.height = '60px';
            cursorOutline.style.borderColor = 'var(--color-secondary)';
        });
        
        el.addEventListener('mouseleave', () => {
            cursorOutline.style.width = '40px';
            cursorOutline.style.height = '40px';
            cursorOutline.style.borderColor = 'var(--color-primary)';
        });
    });
}

// ===============================================
// 4. NAVEGACIÓN Y MENÚ RESPONSIVE
// ===============================================

function initNavigation() {
    // Toggle del menú hamburguesa
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        navToggle.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
    
    // Cerrar menú al hacer clic en enlace
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Smooth scroll para enlaces internos
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.main-header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Actualizar enlace activo
    window.addEventListener('scroll', updateActiveNavLink);
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===============================================
// 5. EFECTO TYPEWRITER EN HERO
// ===============================================

function initTypewriter() {
    const words = ['Full Stack', 'UI/UX Designer', 'React Developer', 'Problem Solver'];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let isWaiting = false;
    
    function type() {
        const currentWord = words[wordIndex];
        
        if (isDeleting) {
            typewriter.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typewriter.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
        }
        
        let typeSpeed = 100;
        
        if (isDeleting) {
            typeSpeed = 50;
        }
        
        if (!isDeleting && charIndex === currentWord.length) {
            isWaiting = true;
            typeSpeed = 1500;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typeSpeed = 500;
        }
        
        if (isWaiting) {
            isWaiting = false;
        }
        
        setTimeout(type, typeSpeed);
    }
    
    setTimeout(type, 1000);
}

// ===============================================
// 6. CONTADORES ANIMADOS
// ===============================================

function initCounters() {
    const counters = document.querySelectorAll('.stat-number');
    const speed = 200;
    
    counters.forEach(counter => {
        const updateCount = () => {
            const target = +counter.getAttribute('data-count');
            const count = +counter.innerText;
            const increment = target / speed;
            
            if (count < target) {
                counter.innerText = Math.ceil(count + increment);
                setTimeout(updateCount, 10);
            } else {
                counter.innerText = target;
            }
        };
        
        // Activar cuando sea visible
        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                updateCount();
                observer.unobserve(counter);
            }
        });
        
        observer.observe(counter);
    });
}

// ===============================================
// 7. SISTEMA DE PROYECTOS
// ===============================================

// Proyectos iniciales (ACTUALIZADOS con enlaces demo)
const initialProjects = [
    {
        id: 1,
        title: "E-commerce Platform",
        module: "modulo1",
        category: ["web-development", "ecommerce-site", "react-projects"],
        year: 2024,
        type: "Full Stack",
        description: "Plataforma de comercio electrónico completa con carrito de compras, sistema de pagos y panel de administración.",
        technologies: ["React", "Node.js", "MongoDB", "Express", "Stripe"],
        stack: ["html", "css", "javascript", "react", "node", "mongodb"],
        image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
        github: "https://github.com/robin-qc/Mod1Eje1-tarjeta-perfil/tree/robin-qc-tarjeta-perfil",
        demo: "https://robin-qc.github.io/Mod1Eje1-tarjeta-perfil/#", // ENLACE DEMO AÑADIDO
        featured: true
    },
    {
        id: 2,
        title: "Fitness Tracker App",
        module: "modulo2",
        category: ["mobile-development", "web-application", "react-projects"],
        year: 2024,
        type: "Mobile",
        description: "Aplicación móvil para seguimiento de ejercicios, nutrición y progreso personal.",
        technologies: ["React Native", "Firebase", "JavaScript"],
        stack: ["html", "css", "javascript", "react"],
        image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
        github: "https://github.com",
        demo: "https://ejemplo-proyecto-2.com", // ENLACE DEMO AÑADIDO
        featured: true
    },
    {
        id: 3,
        title: "Portafolio Personal",
        module: "modulo3",
        category: ["web-development", "portfolio-site", "html-css-js"],
        year: 2024,
        type: "Portafolio",
        description: "Portafolio interactivo desarrollado con HTML, CSS y JavaScript puro.",
        technologies: ["HTML5", "CSS3", "JavaScript", "GSAP"],
        stack: ["html", "css", "javascript"],
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80",
        github: "https://github.com",
        demo: "https://ejemplo-proyecto-3.com", // ENLACE DEMO AÑADIDO
        featured: true
    }
];

function initProjects() {
    // Cargar proyectos del localStorage o usar los iniciales
    const savedProjects = localStorage.getItem('portfolio-projects');
    projects = savedProjects ? JSON.parse(savedProjects) : initialProjects;
    
    // Renderizar proyectos
    renderProjects();
    
    // Inicializar filtros
    initFilters();
    
    // Inicializar filtros por módulo (nuevos)
    initModuleFilters();
    
    // Inicializar filtro avanzado
    initAdvancedFilter();
    
    // Inicializar modal de proyecto
    initProjectModal();
    
    // Inicializar formulario para añadir proyectos
    initAddProjectForm();
    
    // Inicializar gestión de proyectos (editar/eliminar)
    initProjectManagement();
    
    // Mostrar información de categorías (opcional, para debugging)
    showProjectCategories();
}

function renderProjects(filter = 'all') {
    projectsGrid.innerHTML = '';
    
    const filteredProjects = filter === 'all' 
        ? projects 
        : projects.filter(project => project.category.includes(filter));
    
    filteredProjects.forEach(project => {
        const projectCard = createProjectCard(project);
        projectsGrid.appendChild(projectCard);
    });
    
    // Animar entrada de proyectos
    animateProjects();
    
    // Deseleccionar proyecto si fue filtrado
    if (selectedProjectId && !filteredProjects.some(p => p.id == selectedProjectId)) {
        selectedProjectId = null;
        disableManagementButtons();
    }
}

// FUNCIÓN MODIFICADA: Ahora el project-preview es un enlace <a>
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.dataset.category = project.category.join(' ');
    card.dataset.id = project.id;
    
    // Agregar evento de clic para seleccionar
    card.addEventListener('click', (e) => {
        // Evitar selección cuando se hace clic en botones o enlaces
        if (e.target.closest('.action-btn') || e.target.closest('.project-preview')) {
            return;
        }
        
        // Seleccionar/deseleccionar proyecto
        selectProject(card, project.id);
    });
    
    card.innerHTML = `
        <div class="project-image">
            <div class="project-tags">
                ${project.technologies.slice(0, 3).map(tech => 
                    `<span class="tag">${tech}</span>`
                ).join('')}
            </div>
            <img src="${project.image}" alt="${project.title}">
            <div class="project-overlay">
                <a href="${project.demo}" class="project-preview" target="_blank" rel="noopener noreferrer">
                    <i class="fas fa-external-link-alt"></i>
                </a>
            </div>
        </div>
        <div class="project-content">
            <div class="project-header">
                <h3 class="project-title">${project.title}</h3>
                <div class="project-meta">
                    <span class="meta-date"><i class="far fa-calendar"></i> ${project.year}</span>
                    <span class="meta-type">${project.type}</span>
                </div>
            </div>
            <p class="project-description">${project.description}</p>
            <div class="project-actions">
                <button class="action-btn view-details" data-project="${project.id}">
                    <i class="fas fa-eye"></i> Ver Detalles
                </button>
                <a href="${project.github}" class="action-btn" target="_blank">
                    <i class="fab fa-github"></i> Código
                </a>
            </div>
        </div>
    `;
    
    return card;
}

function initFilters() {
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remover clase active de todos los botones
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Añadir clase active al botón clickeado
            button.classList.add('active');
            // Filtrar proyectos
            const filter = button.dataset.filter;
            renderProjects(filter);
            
            // Actualizar filtro avanzado para mantener consistencia
            if (advancedFilterSelect) {
                advancedFilterSelect.value = filter;
                updateFilterStats(filter, projects.filter(p => p.category.includes(filter)).length);
            }
            // Al aplicar un filtro de categoría, desactivar cualquier filtro de módulo
            const moduleBtns = document.querySelectorAll('.module-btn');
            moduleBtns.forEach(mb => mb.classList.remove('active'));
        });
    });
}

// Inicializa botones de filtro por módulo
function initModuleFilters() {
    const moduleButtons = document.querySelectorAll('.module-btn');
    if (!moduleButtons || moduleButtons.length === 0) return;

    moduleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // toggle active class
            moduleButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const moduleKey = btn.dataset.filter; // e.g. 'modulo1'

            // Desactivar botones de categoría
            filterButtons.forEach(b => b.classList.remove('active'));

            // Renderizar proyectos que pertenecen a ese módulo
            renderProjectsByModule(moduleKey);
        });
    });
}

// Renderiza proyectos filtrando por la propiedad `module`
function renderProjectsByModule(moduleKey) {
    projectsGrid.innerHTML = '';

    const filtered = projects.filter(p => p.module === moduleKey);

    if (filtered.length === 0) {
        const msg = document.createElement('div');
        msg.className = 'no-projects-msg';
        msg.textContent = 'No hay proyectos registrados para este módulo.';
        projectsGrid.appendChild(msg);
        updateFilterStats(moduleKey, 0);
        return;
    }

    filtered.forEach(project => {
        const card = createProjectCard(project);
        projectsGrid.appendChild(card);
    });

    animateProjects();
    updateFilterStats(moduleKey, filtered.length);
}

function initProjectModal() {
    // Abrir modal al hacer clic en "Ver Detalles"
    document.addEventListener('click', (e) => {
        if (e.target.closest('.view-details')) {
            const projectId = e.target.closest('.view-details').dataset.project;
            const project = projects.find(p => p.id == projectId);
            if (project) {
                openProjectModal(project);
            }
        }
    });
    
    // Cerrar modal
    modalClose.addEventListener('click', closeProjectModal);
    projectModal.querySelector('.modal-overlay').addEventListener('click', closeProjectModal);
    
    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectModal.style.display === 'flex') {
            closeProjectModal();
        }
    });
}

function openProjectModal(project) {
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="project-modal-content">
            <div class="project-modal-header">
                <h2>${project.title}</h2>
                <div class="project-modal-meta">
                    <span class="badge">${project.type}</span>
                    <span class="year">${project.year}</span>
                </div>
            </div>
            
            <div class="project-modal-image">
                <img src="${project.image}" alt="${project.title}">
            </div>
            
            <div class="project-modal-body">
                <div class="project-description">
                    <h3>Descripción del Proyecto</h3>
                    <p>${project.description}</p>
                </div>
                
                <div class="project-technologies">
                    <h3>Tecnologías Utilizadas</h3>
                    <div class="tech-tags">
                        ${project.technologies.map(tech => 
                            `<span class="tech-tag">${tech}</span>`
                        ).join('')}
                    </div>
                </div>
                
                ${project.stack ? `
                <div class="project-stack">
                    <h3>Stack Tecnológico</h3>
                    <div class="stack-tags">
                        ${project.stack.map(stackItem => 
                            `<span class="stack-tag">${stackItem.toUpperCase()}</span>`
                        ).join('')}
                    </div>
                </div>` : ''}
                
                <div class="project-links">
                    <h3>Enlaces del Proyecto</h3>
                    <div class="links">
                        <a href="${project.github}" class="btn-primary" target="_blank">
                            <i class="fab fa-github"></i> Ver Código en GitHub
                        </a>
                        <a href="${project.demo}" class="btn-secondary" target="_blank">
                            <i class="fas fa-external-link-alt"></i> Ver Demo en Vivo
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    projectModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    projectModal.style.display = 'none';
    document.body.style.overflow = '';
}

// ===============================================
// 8. SISTEMA DE FILTRO AVANZADO
// ===============================================

function initAdvancedFilter() {
    if (!advancedFilterSelect) return;
    
    // Mapeo de valores de filtro a nombres amigables (ACTUALIZADO)
    const filterLabels = {
        'all': 'todos los proyectos',
        'software-development': 'Desarrollo de Software',
        'web-development': 'Desarrollo Web',
        'mobile-development': 'Desarrollo Móvil',
        'database-systems': 'Sistemas de Base de Datos',
        'network-systems': 'Sistemas de Redes',
        'security-systems': 'Seguridad Informática',
        'corporate-site': 'Sitio Corporativo',
        'ecommerce-site': 'Tienda en Línea (E-commerce)',
        'portfolio-site': 'Portafolio',
        'blog-site': 'Blog Personal',
        'landing-page': 'Landing Page',
        'web-application': 'Aplicación Web',
        'html-css-js': 'HTML/CSS/JavaScript (Frontend Básico)',
        'javascript-projects': 'JavaScript/TypeScript',
        'react-projects': 'React.js',
        'vue-projects': 'Vue.js',
        'node-projects': 'Node.js',
        'python-projects': 'Python',
        'php-projects': 'PHP',
        'featured-projects': 'Proyectos Destacados',
        'recent-projects': 'Proyectos Recientes',
        'upds-projects': 'Proyectos UPDS'
    };
    
    // Actualizar estadísticas
    function updateFilterStats(filterValue, filteredCount) {
        const totalCount = projects.length;
        projectCountSpan.textContent = filteredCount;
        
        if (filterValue === 'all' || filterValue === '') {
            filterStatusSpan.textContent = 'Sin filtro activo';
            activeFilterText.textContent = 'Mostrando todos los proyectos';
        } else {
            const filterName = filterLabels[filterValue] || filterValue;
            filterStatusSpan.textContent = `Filtro: ${filterName}`;
            activeFilterText.textContent = `Mostrando proyectos de: ${filterName}`;
        }
    }
    
    // Filtrar proyectos con sistema avanzado
    function filterProjectsAdvanced(filterValue) {
        if (filterValue === 'all' || filterValue === '') {
            renderProjects();
            updateFilterStats('all', projects.length);
            return;
        }
        
        let filteredProjects;
        
        switch(filterValue) {
            case 'featured-projects':
                filteredProjects = projects.filter(p => p.featured === true || p.id <= 3);
                break;
                
            case 'recent-projects':
                const currentYear = new Date().getFullYear();
                filteredProjects = projects.filter(p => p.year >= currentYear - 1);
                break;
                
            case 'upds-projects':
                filteredProjects = projects.filter(p => 
                    (p.description && p.description.toLowerCase().includes('upds')) ||
                    (p.title && p.title.toLowerCase().includes('upds'))
                );
                break;
                
            default:
                filteredProjects = projects.filter(project => {
                    // 1. Buscar en categorías
                    if (project.category && project.category.includes(filterValue)) {
                        return true;
                    }
                    
                    // 2. Buscar en tecnologías
                    if (project.technologies) {
                        const techMap = {
                            'html-css-js': ['html', 'css', 'javascript', 'js'],
                            'javascript-projects': ['javascript', 'typescript', 'js', 'es6'],
                            'react-projects': ['react', 'react.js', 'next.js'],
                            'vue-projects': ['vue', 'vue.js', 'nuxt.js'],
                            'node-projects': ['node', 'node.js', 'express'],
                            'python-projects': ['python', 'django', 'flask'],
                            'php-projects': ['php', 'laravel', 'wordpress']
                        };
                        
                        if (techMap[filterValue]) {
                            return project.technologies.some(tech => 
                                techMap[filterValue].some(term => 
                                    tech.toLowerCase().includes(term)
                                )
                            );
                        }
                    }
                    
                    // 3. Buscar en el stack tecnológico
                    if (project.stack && project.stack.includes(filterValue)) {
                        return true;
                    }
                    
                    // 4. Buscar en tipo de proyecto
                    if (project.type) {
                        const typeMap = {
                            'web-development': ['web', 'frontend', 'full stack'],
                            'mobile-development': ['mobile', 'ios', 'android'],
                            'ecommerce-site': ['e-commerce', 'tienda', 'comercio'],
                            'portfolio-site': ['portfolio', 'portafolio'],
                            'web-application': ['application', 'app', 'dashboard']
                        };
                        
                        if (typeMap[filterValue]) {
                            return typeMap[filterValue].some(term => 
                                project.type.toLowerCase().includes(term)
                            );
                        }
                    }
                    
                    return false;
                });
        }
        
        // Mostrar resultados
        if (filteredProjects.length === 0) {
            projectsGrid.innerHTML = `
                <div class="no-results-message">
                    <i class="fas fa-search fa-3x"></i>
                    <h3>No se encontraron proyectos</h3>
                    <p>No hay proyectos que coincidan con "${filterLabels[filterValue] || filterValue}"</p>
                    <button class="btn-primary" onclick="resetAdvancedFilter()">
                        <i class="fas fa-eye"></i> Ver todos los proyectos
                    </button>
                </div>
            `;
        } else {
            projectsGrid.innerHTML = '';
            filteredProjects.forEach(project => {
                const projectCard = createProjectCard(project);
                projectsGrid.appendChild(projectCard);
            });
            animateProjects();
        }
        
        updateFilterStats(filterValue, filteredProjects.length);
    }
    
    // Función para resetear filtro
    window.resetAdvancedFilter = function() {
        if (advancedFilterSelect) advancedFilterSelect.value = 'all';
        renderProjects();
        updateFilterStats('all', projects.length);
        
        // Actualizar botones de filtro simple
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === 'all') btn.classList.add('active');
        });
    };
    
    // Evento de cambio en el select avanzado
    advancedFilterSelect.addEventListener('change', (e) => {
        const filterValue = e.target.value;
        filterProjectsAdvanced(filterValue);
        
        // Actualizar botones de filtro simple para mantener consistencia
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (filterValue === 'all' && btn.dataset.filter === 'all') {
                btn.classList.add('active');
            }
        });
    });
    
    // Botón limpiar filtro
    if (clearFilterBtn) {
        clearFilterBtn.addEventListener('click', () => {
            advancedFilterSelect.value = 'all';
            filterProjectsAdvanced('all');
            
            // Actualizar botones de filtro simple
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.filter === 'all') btn.classList.add('active');
            });
        });
    }
    
    // Inicializar con todos los proyectos
    updateFilterStats('all', projects.length);
}

// ===============================================
// 9. GESTIÓN DE PROYECTOS (EDITAR/ELIMINAR)
// ===============================================

function initProjectManagement() {
    // Botón Editar
    editProjectBtn.addEventListener('click', () => {
        if (!selectedProjectId) return;
        
        const project = projects.find(p => p.id == selectedProjectId);
        if (project) {
            openEditModal(project);
        }
    });
    
    // Botón Eliminar
    deleteProjectBtn.addEventListener('click', () => {
        if (!selectedProjectId) return;
        
        if (confirm(`¿Estás seguro de que deseas eliminar el proyecto #${selectedProjectId}? Esta acción no se puede deshacer.`)) {
            deleteProject(selectedProjectId);
        }
    });
}

function selectProject(card, projectId) {
    // Remover selección anterior
    document.querySelectorAll('.project-card.selected').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Si ya está seleccionado, deseleccionar
    if (selectedProjectId === projectId) {
        selectedProjectId = null;
        disableManagementButtons();
        return;
    }
    
    // Seleccionar nuevo proyecto
    card.classList.add('selected');
    selectedProjectId = projectId;
    enableManagementButtons();
    
    // Scroll suave a la tarjeta seleccionada
    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function enableManagementButtons() {
    editProjectBtn.classList.add('active');
    deleteProjectBtn.classList.add('active');
    editProjectBtn.title = `Editar proyecto #${selectedProjectId}`;
    deleteProjectBtn.title = `Eliminar proyecto #${selectedProjectId}`;
}

function disableManagementButtons() {
    editProjectBtn.classList.remove('active');
    deleteProjectBtn.classList.remove('active');
    editProjectBtn.title = '';
    deleteProjectBtn.title = '';
}

function openEditModal(project) {
    // Llenar el formulario existente con los datos del proyecto
    document.getElementById('projectTitle').value = project.title;
    document.getElementById('projectCategory').value = project.category[0];
    // Rellenar selector de módulo si existe
    const projectModuleSelect = document.getElementById('projectModule');
    if (projectModuleSelect) projectModuleSelect.value = project.module || '';
    document.getElementById('projectDescription').value = project.description;
    document.getElementById('projectTechnologies').value = project.technologies.join(', ');
    document.getElementById('projectYear').value = project.year;
    document.getElementById('projectImage').value = project.image;
    document.getElementById('projectGithub').value = project.github || '';
    document.getElementById('projectDemo').value = project.demo || ''; // IMPORTANTE: Campo demo
    
    // Cargar los checkboxes de stack
    const stackCheckboxes = document.querySelectorAll('input[name="stack"]');
    stackCheckboxes.forEach(cb => {
        cb.checked = project.stack && project.stack.includes(cb.value);
    });
    
    // Cambiar texto del modal para edición
    const modalHeader = document.querySelector('.add-project-modal .modal-header h3');
    modalHeader.innerHTML = `<i class="fas fa-edit"></i> Editar Proyecto`;
    
    // Modificar el evento del formulario para editar
    // Reemplazar handler de submit para edición (usar onsubmit evita listeners anónimos duplicados)
    projectForm.onsubmit = (e) => handleEditProject(e, project.id);
    
    // Mostrar modal
    addProjectModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// FUNCIÓN MODIFICADA: Ahora guarda el campo demo
function handleEditProject(e, projectId) {
    e.preventDefault();
    
    const index = projects.findIndex(p => p.id == projectId);
    if (index === -1) return;
    
    // Obtener checkboxes seleccionados
    const stackCheckboxes = document.querySelectorAll('input[name="stack"]:checked');
    const stackValues = Array.from(stackCheckboxes).map(cb => cb.value);
    
    // Actualizar proyecto (INCLUYENDO EL CAMPO DEMO)
    projects[index] = {
        ...projects[index],
        title: document.getElementById('projectTitle').value,
        module: document.getElementById('projectModule') ? document.getElementById('projectModule').value : projects[index].module || '',
        category: [document.getElementById('projectCategory').value],
        year: parseInt(document.getElementById('projectYear').value),
        type: document.getElementById('projectCategory').selectedOptions[0].text,
        description: document.getElementById('projectDescription').value,
        technologies: document.getElementById('projectTechnologies').value.split(',').map(t => t.trim()),
        stack: stackValues,
        image: document.getElementById('projectImage').value || projects[index].image,
        github: document.getElementById('projectGithub').value,
        demo: document.getElementById('projectDemo').value // CAMPO DEMO
    };
    
    // Guardar en localStorage
    localStorage.setItem('portfolio-projects', JSON.stringify(projects));
    
    // Renderizar proyectos
    renderProjects();
    
    // Cerrar modal
    closeAddProjectModal();
    
    // Resetear formulario a modo "añadir"
    resetFormToAddMode();
    
    // Deseleccionar proyecto
    selectedProjectId = null;
    disableManagementButtons();
    
    // Mostrar notificación
    showNotification('¡Proyecto editado exitosamente!');
}

function resetFormToAddMode() {
    // Restaurar texto del modal
    const modalHeader = document.querySelector('.add-project-modal .modal-header h3');
    modalHeader.innerHTML = `<i class="fas fa-plus-circle"></i> Añadir Nuevo Proyecto`;
    
    // Restaurar evento del formulario al modo "añadir"
    projectForm.onsubmit = handleProjectSubmit;
    
    // Resetear formulario
    projectForm.reset();
    
    // Resetear checkboxes de stack
    document.querySelectorAll('input[name="stack"]').forEach(cb => {
        cb.checked = false;
    });
}

function deleteProject(projectId) {
    // Filtrar proyectos
    projects = projects.filter(p => p.id != projectId);
    
    // Reasignar IDs si es necesario (opcional)
    projects.forEach((p, index) => {
        p.id = index + 1;
    });
    
    // Guardar en localStorage
    localStorage.setItem('portfolio-projects', JSON.stringify(projects));
    
    // Renderizar proyectos
    renderProjects();
    
    // Deseleccionar proyecto
    selectedProjectId = null;
    disableManagementButtons();
    
    // Mostrar notificación
    showNotification('¡Proyecto eliminado exitosamente!');
}

// ===============================================
// 10. FORMULARIO PARA AÑADIR PROYECTOS
// ===============================================

function initAddProjectForm() {
    // Abrir modal para añadir proyecto
    addProjectBtn.addEventListener('click', () => {
        addProjectModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        resetFormToAddMode(); // Asegurar que esté en modo "añadir"
    });
    
    // Cerrar modal
    addModalClose.addEventListener('click', closeAddProjectModal);
    cancelAddProject.addEventListener('click', closeAddProjectModal);
    addProjectModal.querySelector('.modal-overlay').addEventListener('click', closeAddProjectModal);
    
    // Enviar formulario (usar onsubmit para controlar un único handler)
    projectForm.onsubmit = handleProjectSubmit;
    
    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && addProjectModal.style.display === 'flex') {
            closeAddProjectModal();
        }
    });
}

function closeAddProjectModal() {
    addProjectModal.style.display = 'none';
    document.body.style.overflow = '';
    resetFormToAddMode();
}

// FUNCIÓN MODIFICADA: Ahora incluye el campo demo
function handleProjectSubmit(e) {
    e.preventDefault();
    
    // Obtener checkboxes seleccionados
    const stackCheckboxes = document.querySelectorAll('input[name="stack"]:checked');
    const stackValues = Array.from(stackCheckboxes).map(cb => cb.value);
    
    const newProject = {
        id: projects.length + 1,
        title: document.getElementById('projectTitle').value,
        module: document.getElementById('projectModule') ? document.getElementById('projectModule').value : '',
        category: [document.getElementById('projectCategory').value],
        year: parseInt(document.getElementById('projectYear').value),
        type: document.getElementById('projectCategory').selectedOptions[0].text,
        description: document.getElementById('projectDescription').value,
        technologies: document.getElementById('projectTechnologies').value.split(',').map(t => t.trim()),
        stack: stackValues,
        image: document.getElementById('projectImage').value || 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
        github: document.getElementById('projectGithub').value,
        demo: document.getElementById('projectDemo').value // CAMPO DEMO
    };
    
    // Añadir proyecto
    projects.push(newProject);
    
    // Guardar en localStorage
    localStorage.setItem('portfolio-projects', JSON.stringify(projects));
    
    // Renderizar proyectos
    renderProjects();
    
    // Cerrar modal y resetear formulario
    closeAddProjectModal();
    
    // Mostrar notificación
    showNotification('¡Proyecto añadido exitosamente!');
}

// ===============================================
// 11. SISTEMA DE VINCULACIÓN VISUAL
// ===============================================

// Función para mostrar información de categorías (opcional, para debugging)
function showProjectCategories() {
    console.log("=== CATEGORÍAS DE PROYECTOS ===");
    projects.forEach((project, index) => {
        console.log(`Proyecto ${index + 1}: ${project.title}`);
        console.log(`  Categorías: ${project.category.join(', ')}`);
        console.log(`  Stack: ${project.stack ? project.stack.join(', ') : 'No definido'}`);
        console.log(`  Tecnologías: ${project.technologies.join(', ')}`);
        console.log(`  Demo: ${project.demo}`); // Mostrar enlace demo
        console.log('---');
    });
}

// ===============================================
// 12. ANIMACIONES DE ENTRADA
// ===============================================

function animateProjects() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('animate-in');
    });
}

// ===============================================
// 13. BOTÓN VOLVER ARRIBA
// ===============================================

function initBackToTop() {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ===============================================
// 14. FORMULARIO DE CONTACTO
// ===============================================

function initContactForm() {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            subject: document.getElementById('subject').value,
            message: document.getElementById('message').value
        };
        
        // Aquí normalmente enviarías los datos a un servidor
        console.log('Datos del formulario:', formData);
        
        // Mostrar mensaje de éxito
        showNotification('¡Mensaje enviado exitosamente! Te contactaré pronto.');
        
        // Resetear formulario
        contactForm.reset();
    });
}

// ===============================================
// 15. NOTIFICACIONES
// ===============================================

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Estilos de la notificación
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--gradient-primary);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        transform: translateX(150%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    `;
    
    document.body.appendChild(notification);
    
    // Mostrar notificación
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Ocultar después de 5 segundos
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// ===============================================
// 16. PARTICLES BACKGROUND
// ===============================================

function initParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Posición aleatoria
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 4 + 1;
        const duration = Math.random() * 10 + 10;
        const delay = Math.random() * 5;
        
        particle.style.cssText = `
            position: absolute;
            top: ${y}%;
            left: ${x}%;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.5);
            border-radius: 50%;
            animation: floatParticle ${duration}s ease-in-out infinite;
            animation-delay: ${delay}s;
        `;
        
        particlesContainer.appendChild(particle);
    }
    
    // Añadir keyframes para la animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes floatParticle {
            0%, 100% { transform: translateY(0) translateX(0); opacity: 0.2; }
            50% { transform: translateY(-20px) translateX(10px); opacity: 0.8; }
        }
    `;
    document.head.appendChild(style);
}

// ===============================================
// 17. INICIALIZACIÓN DEL PORTFOLIO
// ===============================================

function initPortfolio() {
    // Inicializar todas las funcionalidades
    initTheme();
    initCustomCursor();
    initNavigation();
    initTypewriter();
    initCounters();
    initProjects();
    initBackToTop();
    initContactForm();
    initParticles();
    
    // Activar animaciones de entrada
    setTimeout(() => {
        document.querySelectorAll('.section').forEach((section, index) => {
            section.style.animationDelay = `${index * 0.2}s`;
        });
    }, 100);
}

// ===============================================
// 18. EVENT LISTENER PARA CARGA COMPLETA
// ===============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Cargado - Iniciando...');
    
    // Inicializar tema PRIMERO antes que todo
    initTheme();
    
    // Simular carga
    simulateLoading();
    
    // Inicializar elementos que no dependen del loading
    // initPortfolio() ya se llamará desde simulateLoading()
});

// ===============================================
// 19. OPTIMIZACIONES ADICIONALES
// ===============================================

// Lazy loading para imágenes
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                imageObserver.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// Performance: throttling para eventos scroll
let scrollTimeout;
window.addEventListener('scroll', () => {
    if (!scrollTimeout) {
        scrollTimeout = setTimeout(() => {
            scrollTimeout = null;
            // Actualizar elementos dependientes del scroll
            updateActiveNavLink();
        }, 100);
    }
});

// Console greeting
console.log(`
%c🎨 PORTAFOLIO PROFESIONAL 🚀
%cDesarrollado por: Maycol Robin Quispe Calani
%cUPDS - Universidad Privada Domingo Savio
%cBienvenido a mi portafolio interactivo!
`, 
'color: #1a3a8f; font-size: 18px; font-weight: bold;',
'color: #2a4da8; font-size: 14px;',
'color: #ffcc00; font-size: 14px;',
'color: #00a3e0; font-size: 14px;'
);