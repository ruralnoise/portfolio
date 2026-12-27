const companyCardScript = Array.from(document.scripts).find((script) => script.src.includes('/company-card/index.js'));
const companyCardStylesheet = companyCardScript
  ? new URL('./styles.css', companyCardScript.src).href
  : new URL('./styles.css', window.location.href).href;

class CompanyCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = companyCardStylesheet;
    this.shadowRoot.appendChild(link);
  }

  static get observedAttributes() {
    return ['img', 'company', 'years', 'description', 'link'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this[name] = newValue;
      this.render();
    }
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const current = this.shadowRoot.querySelector('.company-card');
    if (current) current.remove();

    const card = document.createElement('a');
    card.className = 'company-card';
    card.href = this.link || '#';
    card.innerHTML = `
      <img src="${this.img || ''}" alt="">
      <div class="content">
        <div class="heading">
          <h2>${this.company || ''}</h2>
          <time>${this.years || ''}</time>
        </div>
        <p>${this.description || ''}</p>
      </div>
    `;

    this.shadowRoot.appendChild(card);
  }
}

customElements.define('company-card', CompanyCard);
