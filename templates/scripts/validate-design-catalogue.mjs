import { designProducts } from '../src/landing-page/2/design-products.js';

const requiredCategories = ['Y-Spoke', 'Multi-Spoke', 'Mesh', 'Deep Dish', 'Split-Spoke'];
const seen = new Set();

for (const product of designProducts) {
  if (!product.brand || !product.model || !Array.isArray(product.design) || !product.design.length) {
    throw new Error('A catalogue record is missing its brand, model or design classification.');
  }
  if (seen.has(product.model)) {
    throw new Error('Duplicate catalogue model: ' + product.model);
  }
  seen.add(product.model);
  if (!/^https:\/\//.test(product.image) || !/^https:\/\//.test(product.source)) {
    throw new Error('A catalogue record is missing a valid image or source URL: ' + product.model);
  }
}

for (const category of requiredCategories) {
  const count = designProducts.filter(product => product.design.includes(category)).length;
  if (count < 20) {
    throw new Error(category + ' has only ' + count + ' products; minimum is 20.');
  }
  console.log(category + ': ' + count + ' models');
}

console.log('Validated ' + designProducts.length + ' unique catalogue models.');
