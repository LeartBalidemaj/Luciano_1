/* products.js — Collection catalogue with asymmetric editorial grid data */

window.LUCIANO_PRODUCTS = [
    /* SUITS */
    { id: "s001", category: "suits", nameKey: "Palazzo I", price: "€ 2.400", img: "assets/hero_suit_model.png", alt: "Kostum Palazzo I", editorial: true },
    { id: "s002", category: "suits", nameKey: "Venezia II", price: "€ 2.750", img: "assets/suit_glen_check.png", alt: "Kostum Venezia II", editorial: false },
    { id: "s003", category: "suits", nameKey: "Milano Double", price: "€ 2.900", img: "https://images.unsplash.com/photo-1593032465175-481ac7f401a0?q=80&w=800", alt: "Milano Double Suit", editorial: false },

    /* TUXEDOS */
    { id: "t001", category: "tuxedos", nameKey: "Il Signore", price: "€ 3.200", img: "https://plus.unsplash.com/premium_photo-1681841596729-4e6c62e23f0a?q=80&w=661&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", alt: "Tuxedo Il Signore", editorial: true },
    { id: "t002", category: "tuxedos", nameKey: "Midnight Gala", price: "€ 3.500", img: "assets/tuxedo_midnight_navy.png", alt: "Midnight Gala Tuxedo", editorial: false },
    { id: "t003", category: "tuxedos", nameKey: "Velvet Peak", price: "€ 3.800", img: "https://images.unsplash.com/photo-1549991191-5362425682ee?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", alt: "Velvet Peak Tuxedo", editorial: false },

    /* BLAZERS */
    { id: "b001", category: "blazers", nameKey: "Principe Blazer", price: "€ 1.180", img: "assets/blazer_editorial.png", alt: "Blazer Principe", editorial: true },
    { id: "b002", category: "blazers", nameKey: "Romano Sport", price: "€ 1.050", img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800", alt: "Blazer Romano Sport", editorial: false },
    { id: "b003", category: "blazers", nameKey: "Classic Navy", price: "€ 950", img: "https://images.unsplash.com/photo-1505022610485-0249ba5b3675?q=80&w=800", alt: "Classic Navy Blazer", editorial: false },

    /* JACKETS */
    { id: "j001", category: "jackets", nameKey: "Alba Coat", price: "€ 2.800", img: "assets/jacket_overcoat_luxury.png", alt: "Mantua Alba", editorial: true },
    { id: "j002", category: "jackets", nameKey: "Nordic Parka", price: "€ 1.950", img: "https://images.unsplash.com/photo-1622866651408-f373152f173b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", alt: "Nordic Parka Masculin", editorial: false },
    { id: "j003", category: "jackets", nameKey: "Atelier Field", price: "€ 1.400", img: "assets/hero_fabric_detail.png", alt: "Atelier Field Jacket", editorial: false },

    /* POLO */
    { id: "pl001", category: "polo", nameKey: "Silk Touch Polo", price: "€ 420", img: "assets/polo_cashmere_silk.png", alt: "Silk Polo", editorial: true },
    { id: "pl002", category: "polo", nameKey: "Long Sleeve Knit", price: "€ 480", img: "assets/polo_cashmere_silk.png", alt: "Long Sleeve Polo", editorial: false },
    { id: "pl003", category: "polo", nameKey: "Sportivo Pima", price: "€ 350", img: "assets/polo_cashmere_silk.png", alt: "Sportivo Polo", editorial: false },

    /* SHOES */
    { id: "sh001", category: "shoes", nameKey: "Oxford Heritage", price: "€ 920", img: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?q=80&w=800", alt: "Oxford Heritage Shoes", editorial: true },
    { id: "sh002", category: "shoes", nameKey: "Navy Blue Elite", price: "€ 880", img: "https://images.unsplash.com/photo-1668069226492-508742b03147?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", alt: "Monk Strap Shoes", editorial: false },
    { id: "sh003", category: "shoes", nameKey: "Derby Artigianale", price: "€ 750", img: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?q=80&w=800", alt: "Këpucë Artigianale", editorial: false },
];

function getCategoryLabel(cat) {
    const map = {
        suits: { sq: 'Kostume', en: 'Suits', it: 'Abiti' },
        blazers: { sq: 'Blazerë', en: 'Blazers', it: 'Blazer' },
        tuxedos: { sq: 'Tuxedo', en: 'Tuxedos', it: 'Smoking' },
        jackets: { sq: 'Jaketa', en: 'Jackets', it: 'Giacche' },
        polo: { sq: 'Polo', en: 'Polo Shirts', it: 'Polo' },
        shoes: { sq: 'Këpucë', en: 'Shoes', it: 'Scarpe' },
    };
    return (map[cat] && map[cat][window.currentLang]) || cat;
}

function renderProducts(filter) {
    const grid = document.getElementById('collectionGrid');
    if (!grid) return;
    grid.innerHTML = '';

    let products = [];

    if (filter === 'all') {
        /* Show only the first item of each category */
        const categories = [...new Set(window.LUCIANO_PRODUCTS.map(p => p.category))];
        products = categories.map(cat => window.LUCIANO_PRODUCTS.find(p => p.category === cat));
    } else {
        /* Show all items of the selected category */
        products = window.LUCIANO_PRODUCTS.filter(p => p.category === filter);
    }

    products.forEach((p, idx) => {
        const card = document.createElement('article');
        card.className = 'product-card animate-in';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', p.nameKey);

        card.innerHTML = `
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.alt}" loading="${idx < 3 ? 'eager' : 'lazy'}" />
      </div>
      <div class="product-overlay">
        <span class="product-cat">${getCategoryLabel(p.category)}</span>
        <h3 class="product-name">${p.nameKey}</h3>
        <span class="product-price">${p.price}</span>
      </div>
      <span class="product-cta" aria-hidden="true">${window.currentLang === 'it' ? 'Vedi' : window.currentLang === 'en' ? 'View' : 'Shiko'} →</span>
    `;

        grid.appendChild(card);

        /* OPEN MODAL ON CLICK */
        on(card, 'click', () => {
            if (window.openProductModal) window.openProductModal(p);
        });

        /* Stagger animate */
        requestAnimationFrame(() => {
            setTimeout(() => card.classList.add('visible'), idx * 80);
        });
    });
}
