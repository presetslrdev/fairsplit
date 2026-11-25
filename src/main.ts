import './styles/tokens.css';
import './styles/global.css';

import { DEMO_TRIP_PRESET } from './presets/demoGroups';
import { navigateTo, parseHashRoute, subscribeRoute, type RouteMatch } from './router/hashRouter';
import { AppStore } from './store/appStore';
import { clearElement, el } from './ui/dom';
import { renderAboutPage } from './ui/pages/aboutPage';
import { renderGroupDetailPage } from './ui/pages/groupDetailPage';
import { renderGroupsPage } from './ui/pages/groupsPage';

const root = document.querySelector<HTMLElement>('#app');
if (!root) {
  throw new Error('Root #app element not found');
}

const store = new AppStore([DEMO_TRIP_PRESET]);
let currentRoute: RouteMatch = parseHashRoute(window.location.hash);

const mainContainer = el('main', { className: 'main-container' });
const aboutLink = el('a', {
  className: 'nav-link',
  text: 'О нас',
  attrs: { href: '#/about' },
});
const groupsLink = el('a', {
  className: 'nav-link',
  text: 'Группы и расходы',
  attrs: { href: '#/groups' },
});

const topbar = el('header', {
  className: 'topbar',
  children: [
    el('div', {
      className: 'topbar-inner',
      children: [
        el('a', {
          className: 'brand',
          text: 'FairSplit',
          attrs: { href: '#/about' },
          onClick: (event) => {
            event.preventDefault();
            navigateTo('/about');
          },
        }),
        el('nav', {
          className: 'nav-links',
          children: [aboutLink, groupsLink],
        }),
      ],
    }),
  ],
});

const shell = el('div', {
  className: 'app-shell',
  children: [topbar, mainContainer],
});

root.append(shell);

function render(): void {
  aboutLink.classList.toggle('is-active', currentRoute.name === 'about');
  groupsLink.classList.toggle('is-active', currentRoute.name !== 'about');

  clearElement(mainContainer);

  if (currentRoute.name === 'about') {
    mainContainer.append(renderAboutPage());
    return;
  }
  if (currentRoute.name === 'groups') {
    mainContainer.append(renderGroupsPage(store));
    return;
  }
  mainContainer.append(renderGroupDetailPage(store, currentRoute.groupId));
}

store.subscribe(() => {
  render();
});

subscribeRoute((route) => {
  currentRoute = route;
  render();
});

render();
