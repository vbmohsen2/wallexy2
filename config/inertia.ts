/**
 * Feel free to let me know via PR,
 * if you find something broken in this config file.
 */

import {InertiaConfig} from '@ioc:EidelLev/Inertia';

/*
|--------------------------------------------------------------------------
| Inertia-AdonisJS config
|--------------------------------------------------------------------------
|
*/

export const inertia: InertiaConfig = {
  view: 'app',
  ssr: {
    enabled: true,
    allowList: ['index', 'category/show', 'product/show', 'blog/index', 'blog/show' , 'product/gallery', 'essential/price','measure','before-buy','faq','shipping-return','privacy','terms','partners']
  },
};
