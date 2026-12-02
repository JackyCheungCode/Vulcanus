const text = value => typeof value === 'string' ? value.trim() : '';
const listText = value => Array.isArray(value) ? value.filter(Boolean).join(' / ') : text(value);

export function configureHref(product = {}, category = '') {
  const params = new URLSearchParams();
  const values = {
    category: text(category || product.category),
    brand: text(product.brand),
    product: text(product.model || product.title || product.name),
    image: text(product.image),
    design: listText(product.design),
    series: text(product.series || product.style),
    construction: text(product.construction),
    application: text(product.application || product.purpose),
    profile: text(product.profile),
    sizes: text(product.sizes || product.size),
    source: text(product.source)
  };
  Object.entries(values).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return '/configure/?' + params.toString();
}
